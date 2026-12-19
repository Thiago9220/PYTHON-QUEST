"""Monta a cidade de Python Quest no Blender e renderiza as camadas do mapa.

Roda dentro do Blender. Normalmente é chamado por scripts/build_city_map.py:

    blender -b --factory-startup -P scripts/city_map_scene.py -- --out DIR

Gera em DIR:
    city_dark.png   cidade sem energia (AURORA e luzes de emergência)
    city_lit.png    cidade restaurada (janelas, postes e holofotes acesos)
    city_id.png     uma cor chapada por setor, usada para recortar as máscaras
    *_detail.png    vistas de cada instalação para o painel
    city_scene.json posição de cada setor, traçado da rede e luzes de sinalização
Com --save-blend também salva city_map.blend para ajustes à mão.

A planta (terreno, bairros, setores e avenidas da rede) fica em
scripts/city_map_layout.py. A cidade é original e cresceu em camadas: as Docas
e a bacia do porto ao sul, o canal que desce do oeste, a cidade velha no meio,
a ferrovia e as indústrias a leste e o planalto de AURORA ao norte. Cada bairro
tem a própria grade de quarteirões e o próprio tipo de prédio.

Direção de arte: entardecer encoberto. O sol baixo e o céu azul mostram
concreto, aço, cobre oxidado, ferrugem e tinta industrial gasta; as sombras dão
profundidade sem esconder a arte. A restauração acende janelas, postes e
holofotes; o único branco frio é o de AURORA.

A rede de serviço (valas de cabos) corre ao lado das avenidas e liga os setores
na ordem em que um abre o outro. As luzes de sinalização dos marcos não acendem
no render: o jogo as desenha por cima, conforme o progresso.
"""

import argparse
import json
import math
import random
import sys
import time
from dataclasses import dataclass
from itertools import pairwise
from pathlib import Path

import bmesh
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import city_map_layout as L

ORACLE = L.ORACLE
PLATEAU_H = L.PLATEAU_H
CORE_IDS = {cid for cid, _, _ in L.CORE} | {ORACLE}

# Cores de luz (RGB linear). Sódio nas ruas, incandescente e fluorescente nas
# janelas e um branco frio reservado para AURORA.
SODIUM = (1.0, 0.36, 0.085)
WARM = (1.0, 0.52, 0.19)
FLUOR = (0.8, 0.88, 0.8)
AURORA_WHITE = (0.22, 0.75, 1.0)
# Entardecer encoberto: sol baixo e quente a sudoeste, céu cinza-azulado.
SUN_COLOR = (1.0, 0.74, 0.52)
SUN_ENERGY = 4.6
SUN_ELEVATION = 27.0
SUN_AZIMUTH = 212.0  # de onde vem a luz, em graus (0 = leste, 90 = norte)
SKY_HORIZON = (0.46, 0.44, 0.41)
SKY_ZENITH = (0.22, 0.25, 0.3)
SKY_STRENGTH = 1.35
EXPOSURE = 0.2


@dataclass(frozen=True)
class Lighting:
    sun_color: tuple
    sun_energy: float
    elevation: float
    azimuth: float
    sun_angle: float
    horizon: tuple
    zenith: tuple
    sky_strength: float
    exposure: float


LIGHTING = {
    "legacy": Lighting(SUN_COLOR, SUN_ENERGY, SUN_ELEVATION, SUN_AZIMUTH, 1.5,
                       SKY_HORIZON, SKY_ZENITH, SKY_STRENGTH, EXPOSURE),
    "day": Lighting((1.0, 0.93, 0.83), 2.4, 54, 209, 15,
                    (0.43, 0.49, 0.54), (0.31, 0.41, 0.55), 1.55, 0.22),
    "dusk": Lighting((1.0, 0.59, 0.32), 4.3, 19, 197, 3.5,
                     (0.43, 0.5, 0.59), (0.17, 0.27, 0.42), 0.92, 0.36),
    "night": Lighting((0.49, 0.64, 1.0), 0.69, 37, 238, 8,
                      (0.19, 0.24, 0.31), (0.09, 0.15, 0.27), 0.75, 0.17),
}


def V(p, z=0.0):
    return Vector((p[0], p[1], z))


def ground_z(p):
    return L.ground_height(p[0], p[1])


def resample(points, step=1.2):
    """Pontos a cada `step` unidades ao longo da linha, mantendo os vértices."""
    pts = [Vector((p[0], p[1], p[2] if len(p) > 2 else 0.0)) for p in points]
    out = [pts[0]]
    for a, b in pairwise(pts):
        k = max(1, math.ceil((b - a).length / step))
        out += [a.lerp(b, i / k) for i in range(1, k + 1)]
    return out


# ------------------------------------------------------------------ args
def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--width", type=int, default=2880)
    ap.add_argument("--height", type=int, default=1620)
    ap.add_argument("--samples", type=int, default=64)
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--look", choices=LIGHTING, default="legacy")
    ap.add_argument("--only", default="lit,dark,id,details", help="camadas a renderizar")
    ap.add_argument("--save-blend", action="store_true")
    return ap.parse_args(argv)


# ------------------------------------------------------------------ nodes
class Kit:
    """Atalhos para montar node trees de material."""

    def __init__(self, tree):
        self.t = tree
        self.n = tree.nodes
        self.l = tree.links

    def node(self, kind, **props):
        node = self.n.new(kind)
        for key, value in props.items():
            setattr(node, key, value)
        return node

    def feed(self, sock, value):
        if isinstance(value, bpy.types.NodeSocket):
            self.l.new(value, sock)
        elif value is not None:
            sock.default_value = value

    def math(self, op, a, b=None):
        node = self.node("ShaderNodeMath", operation=op)
        self.feed(node.inputs[0], a)
        if b is not None:
            self.feed(node.inputs[1], b)
        return node.outputs[0]

    def vmath(self, op, a, b=None):
        node = self.node("ShaderNodeVectorMath", operation=op)
        self.feed(node.inputs[0], a)
        if b is not None:
            self.feed(node.inputs[1], b)
        return node.outputs[0]

    def vscale(self, vec, scalar):
        node = self.node("ShaderNodeVectorMath", operation="SCALE")
        self.feed(node.inputs[0], vec)
        self.feed(node.inputs["Scale"], scalar)
        return node.outputs[0]

    def xyz(self, vec):
        node = self.node("ShaderNodeSeparateXYZ")
        self.feed(node.inputs[0], vec)
        return node.outputs

    def lights(self):
        """Interruptor global: 0 = cidade bloqueada, 1 = restaurada."""
        node = self.n.get("LIGHTS")
        if node is None:
            node = self.node("ShaderNodeValue")
            node.name = "LIGHTS"
            node.outputs[0].default_value = 0.0
        return node.outputs[0]

    def grain(self, position, scale, stretch=(1, 1, 1)):
        noise = self.node("ShaderNodeTexNoise")
        self.feed(noise.inputs["Vector"], self.vmath("MULTIPLY", position, stretch))
        noise.inputs["Scale"].default_value = scale
        noise.inputs["Detail"].default_value = 3.5
        return noise.outputs["Fac"]

    def relief(self, bsdf, height, distance):
        bump = self.node("ShaderNodeBump")
        bump.inputs["Distance"].default_value = distance
        self.feed(bump.inputs["Height"], height)
        self.feed(bsdf.inputs["Normal"], bump.outputs["Normal"])


def new_mat(name, base, rough=0.5, metal=0.0):
    mat = bpy.data.materials.new(name)
    if mat.node_tree is None:  # Blender < 5 só cria a node tree com use_nodes
        mat.use_nodes = True
    kit = Kit(mat.node_tree)
    out = next((n for n in kit.n if n.type == "OUTPUT_MATERIAL"), None) or kit.node(
        "ShaderNodeOutputMaterial"
    )
    bsdf = next((n for n in kit.n if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is None:
        bsdf = kit.node("ShaderNodeBsdfPrincipled")
        kit.l.new(bsdf.outputs[0], out.inputs["Surface"])
    bsdf.inputs["Base Color"].default_value = (*base, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    return mat, kit, bsdf


def facade_mat(
    name,
    base,
    density=0.34,
    strength=2.6,
    palette=(WARM, SODIUM, FLUOR),
    floor_h=1.1,
    col_w=0.9,
    zband=(0.38, 0.82),
    hband=(0.28, 0.78),
    glass=(0.022, 0.026, 0.03),
    metal=0.04,
):
    """Fachada com grade de janelas em coordenadas de mundo.

    Apagadas, as janelas são vidro escuro que reflete o céu; com LIGHTS = 1,
    uma fração `density` acende em cores quentes. Cada prédio varia um pouco o
    tom da parede, para a rua não parecer carimbada.
    """
    mat, k, bsdf = new_mat(name, base, 0.86, metal)
    geo = k.node("ShaderNodeNewGeometry")
    info = k.node("ShaderNodeObjectInfo")
    p = k.xyz(geo.outputs["Position"])
    nrm = k.xyz(geo.outputs["Normal"])
    wall = k.math("LESS_THAN", k.math("ABSOLUTE", nrm["Z"]), 0.5)
    roof = tuple(min(1.0, c * 1.1 + 0.01) for c in base)
    tone = k.math("ADD", 0.57, k.math("MULTIPLY", info.outputs["Random"], 0.81))
    runoff = k.grain(geo.outputs["Position"], 1.35, (1, 1, 0.11))
    tone = k.math("MULTIPLY", tone, k.math("ADD", 0.23, k.math("MULTIPLY", runoff, 1.44)))
    surface = k.vscale(
        k.vmath("ADD", roof, k.vscale(tuple(b - r for b, r in zip(base, roof)), wall)),
        tone,
    )
    fz = k.math("FRACT", k.math("DIVIDE", p["Z"], floor_h))
    bz = k.math(
        "MULTIPLY",
        k.math("GREATER_THAN", fz, zband[0]),
        k.math("LESS_THAN", fz, zband[1]),
    )
    # Projetar a posição na tangente da parede mantém a largura das janelas
    # mesmo nos quarteirões diagonais. O mesmo índice controla a luz do cômodo.
    along = k.math("SUBTRACT", k.math("MULTIPLY", p["X"], nrm["Y"]),
                   k.math("MULTIPLY", p["Y"], nrm["X"]))
    column = k.math("DIVIDE", along, col_w)
    fh = k.math("FRACT", column)
    bh = k.math(
        "MULTIPLY",
        k.math("GREATER_THAN", fh, hband[0]),
        k.math("LESS_THAN", fh, hband[1]),
    )
    window = k.math("MULTIPLY", wall, k.math("MULTIPLY", bz, bh))
    sill = k.math("MULTIPLY", wall, k.math("LESS_THAN", fz, 0.09))
    surface = k.vscale(surface, k.math("SUBTRACT", 1, k.math("MULTIPLY", sill, 0.46)))
    k.relief(bsdf, k.math("SUBTRACT", 1, window), 0.085)
    k.feed(
        bsdf.inputs["Base Color"],
        k.vmath("ADD", surface, k.vscale(k.vmath("SUBTRACT", glass, surface), window)),
    )
    k.feed(
        bsdf.inputs["Roughness"],
        k.math("SUBTRACT", 0.86, k.math("MULTIPLY", window, 0.64)),
    )

    index = k.node("ShaderNodeCombineXYZ")
    k.feed(index.inputs["X"], k.math("FLOOR", column))
    k.feed(index.inputs["Y"], k.math("FLOOR", k.math("DIVIDE", p["Z"], floor_h)))
    k.feed(index.inputs["Z"], info.outputs["Random"])
    cell = index.outputs[0]
    wn = k.node("ShaderNodeTexWhiteNoise", noise_dimensions="3D")
    k.feed(wn.inputs["Vector"], cell)
    wn2 = k.node("ShaderNodeTexWhiteNoise", noise_dimensions="3D")
    k.feed(wn2.inputs["Vector"], k.vmath("ADD", cell, (31.7, 17.3, 5.9)))
    ramp = k.node("ShaderNodeValToRGB")
    cr = ramp.color_ramp
    cr.interpolation = "CONSTANT"
    cr.elements[0].position = 0.0
    cr.elements[0].color = (*palette[0], 1.0)
    cr.elements[1].position = 0.55
    cr.elements[1].color = (*palette[1], 1.0)
    cr.elements.new(0.86).color = (*palette[2], 1.0)
    k.feed(ramp.inputs["Fac"], wn2.outputs["Value"])

    on = k.math("GREATER_THAN", wn.outputs["Value"], 1.0 - density)
    # Uma parte das moradias tem luz de emergência antes da restauração.
    power = k.lights()
    if name in {"brick", "stone_facade", "plaster", "facade", "facade_tall"}:
        backup = k.math("GREATER_THAN", wn.outputs["Value"], 0.82)
        power = k.math("MAXIMUM", power, k.math("MULTIPLY", backup, 0.72))
    lit = k.math("MULTIPLY", k.math("MULTIPLY", window, on), power)
    # Variação de brilho por janela, para não ficar uniforme.
    lit = k.math("MULTIPLY", lit, k.math("ADD", 0.24, k.math("MULTIPLY", wn2.outputs["Value"], 1.7)))
    k.feed(
        bsdf.inputs["Emission Color"],
        k.vscale(ramp.outputs["Color"], k.math("MULTIPLY", lit, strength)),
    )
    bsdf.inputs["Emission Strength"].default_value = 1.0
    return mat


def lamp_mat(name, color, strength, off=0.0):
    """Lâmpada que só acende com a cidade restaurada."""
    mat, k, bsdf = new_mat(name, (0.05, 0.05, 0.05), 0.4)
    bsdf.inputs["Emission Color"].default_value = (*color, 1.0)
    k.feed(
        bsdf.inputs["Emission Strength"],
        k.math("ADD", k.math("MULTIPLY", k.lights(), strength), off),
    )
    return mat


def glow_mat(name, color, strength):
    """Brilho sempre aceso: só AURORA, que nunca desligou."""
    mat, _, bsdf = new_mat(name, (0.02, 0.02, 0.02), 0.4)
    bsdf.inputs["Emission Color"].default_value = (*color, 1.0)
    bsdf.inputs["Emission Strength"].default_value = strength
    return mat


def wet_mat(name, base, rough_lo, rough_hi, scale=0.05, metal=0.0, joints=0.0):
    """Chão molhado: poças com rugosidade baixa refletem as luzes.

    Com `joints`, desenha as juntas de um piso de placas com esse espaçamento.
    """
    mat, k, bsdf = new_mat(name, base, rough_hi, metal)
    geo = k.node("ShaderNodeNewGeometry")
    grit = k.grain(geo.outputs["Position"], 2.25)
    k.relief(bsdf, grit, 0.034)
    tone = k.math("ADD", 0.48, k.math("MULTIPLY", grit, 0.84))
    if joints:
        p = k.xyz(geo.outputs["Position"])
        lx = k.math(
            "LESS_THAN", k.math("FRACT", k.math("DIVIDE", p["X"], joints)), 0.035
        )
        ly = k.math(
            "LESS_THAN", k.math("FRACT", k.math("DIVIDE", p["Y"], joints)), 0.035
        )
        line = k.math("MAXIMUM", lx, ly)
        tone = k.math("MULTIPLY", tone, k.math("SUBTRACT", 1, k.math("MULTIPLY", line, 0.5)))
    noise = k.node("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale
    noise.inputs["Detail"].default_value = 3.0
    k.feed(noise.inputs["Vector"], geo.outputs["Position"])
    mr = k.node("ShaderNodeMapRange")
    k.feed(mr.inputs["Value"], noise.outputs["Fac"])
    mr.inputs["From Min"].default_value = 0.42
    mr.inputs["From Max"].default_value = 0.62
    mr.inputs["To Min"].default_value = rough_lo
    mr.inputs["To Max"].default_value = rough_hi
    k.l.new(mr.outputs["Result"], bsdf.inputs["Roughness"])
    # O agregado escurece nas áreas encharcadas.
    dry = k.math("ADD", 0.49, k.math("MULTIPLY", mr.outputs["Result"], 0.82))
    k.feed(bsdf.inputs["Base Color"], k.vscale(base, k.math("MULTIPLY", dry, tone)))
    return mat


def water_mat(polish):
    mat, k, bsdf = new_mat("water", (0.03, 0.045, 0.05), 0.12)
    bsdf.inputs["IOR"].default_value = 1.33
    geo = k.node("ShaderNodeNewGeometry")
    noise = k.node("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 0.9
    noise.inputs["Detail"].default_value = 4.0
    k.feed(
        noise.inputs["Vector"],
        k.vmath("MULTIPLY", geo.outputs["Position"], (0.46, 2.4, 1.0)),
    )
    bump = k.node("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.12
    k.l.new(noise.outputs["Fac"], bump.inputs["Height"])
    k.l.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    if polish:
        ripples = k.math("POWER", noise.outputs["Fac"], 3.0)
        k.feed(bsdf.inputs["Base Color"], k.vmath(
            "ADD", (0.012, 0.029, 0.036), k.vscale((0.04, 0.095, 0.095), ripples)
        ))
        roughness = k.math("ADD", 0.065, k.math("MULTIPLY", noise.outputs["Fac"], 0.16))
        k.feed(bsdf.inputs["Roughness"], roughness)
        bump.inputs["Strength"].default_value = 0.34
    return mat


def weathered_mat(name, base, wear, rough, *, scale, metal=0.0, runoff=False):
    """Manchas espaçadas em escala de mundo, com escorrimento em fachadas."""
    mat, k, bsdf = new_mat(name, base, rough, metal)
    position = k.node("ShaderNodeNewGeometry").outputs["Position"]
    noise = k.node("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = scale
    noise.inputs["Detail"].default_value = 2.4
    stretch = (2.4, 2.4, 0.22) if runoff else (1.0, 1.0, 1.0)
    k.feed(noise.inputs["Vector"], k.vmath("MULTIPLY", position, stretch))
    color_ramp = k.node("ShaderNodeValToRGB")
    ramp = color_ramp.color_ramp
    ramp.elements[0].position, ramp.elements[0].color = 0.45, (*base, 1.0)
    ramp.elements[1].position, ramp.elements[1].color = 0.77, (*wear, 1.0)
    k.feed(color_ramp.inputs["Fac"], noise.outputs["Fac"])
    k.feed(bsdf.inputs["Base Color"], color_ramp.outputs["Color"])
    bump = k.node("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.22
    bump.inputs["Distance"].default_value = 0.095
    k.feed(bump.inputs["Height"], noise.outputs["Fac"])
    k.feed(bsdf.inputs["Normal"], bump.outputs["Normal"])
    return mat


def dock_brick():
    mat, k, bsdf = new_mat("dock_fired_brick", (0.18, 0.085, 0.053), 0.94)
    surface = k.node("ShaderNodeNewGeometry")
    pos = k.xyz(surface.outputs["Position"])
    normal = k.xyz(surface.outputs["Normal"])
    along_x = k.math("GREATER_THAN", k.math("ABSOLUTE", normal["Y"]), 0.5)
    horizontal = k.math(
        "ADD",
        k.math("MULTIPLY", pos["X"], along_x),
        k.math("MULTIPLY", pos["Y"], k.math("SUBTRACT", 1.0, along_x)),
    )
    vector = k.node("ShaderNodeCombineXYZ")
    k.feed(vector.inputs["X"], horizontal)
    k.feed(vector.inputs["Y"], pos["Z"])
    brick = k.node("ShaderNodeTexBrick")
    k.feed(brick.inputs["Vector"], vector.outputs[0])
    brick.inputs["Scale"].default_value = 1.0
    brick.inputs["Brick Width"].default_value = 0.64
    brick.inputs["Row Height"].default_value = 0.27
    brick.inputs["Mortar Size"].default_value = 0.021
    brick.inputs["Color1"].default_value = (0.22, 0.105, 0.066, 1)
    brick.inputs["Color2"].default_value = (0.09, 0.049, 0.032, 1)
    brick.inputs["Mortar"].default_value = (0.115, 0.103, 0.088, 1)
    k.feed(bsdf.inputs["Base Color"], brick.outputs["Color"])
    return mat


def finish_container(material):
    """Chapa corrugada nas paredes, com perfis escuros nas bordas do módulo."""
    k = Kit(material.node_tree)
    surface = next(node for node in k.n if node.type == "BSDF_PRINCIPLED")
    tex = k.node("ShaderNodeTexCoord")
    coords = k.xyz(tex.outputs["Generated"])
    geometry = k.node("ShaderNodeNewGeometry")
    local = k.node("ShaderNodeVectorTransform", vector_type="NORMAL", convert_from="WORLD", convert_to="OBJECT")
    k.feed(local.inputs["Vector"], geometry.outputs["Normal"])
    normal = k.xyz(local.outputs["Vector"])
    front = k.math("GREATER_THAN", k.math("ABSOLUTE", normal["Y"]), 0.5)
    along = k.math(
        "ADD", k.math("MULTIPLY", coords["X"], front),
        k.math("MULTIPLY", coords["Y"], k.math("SUBTRACT", 1.0, front)),
    )
    wall = k.math("LESS_THAN", k.math("ABSOLUTE", normal["Z"]), 0.5)
    middle = k.math("LESS_THAN", k.math("ABSOLUTE", k.math("SUBTRACT", along, 0.5)), 0.455)
    height = k.math("LESS_THAN", k.math("ABSOLUTE", k.math("SUBTRACT", coords["Z"], 0.5)), 0.415)
    panel = k.math("MULTIPLY", wall, k.math("MULTIPLY", middle, height))
    wave = k.math("COSINE", k.math("MULTIPLY", along, 14 * math.tau))
    rib = k.math("MULTIPLY", panel, k.math("ADD", 0.5, k.math("MULTIPLY", wave, 0.5)))
    speckle = k.node("ShaderNodeTexNoise")
    speckle.inputs["Scale"].default_value = 2.8
    k.feed(speckle.inputs["Vector"], geometry.outputs["Position"])
    faded = k.math("ADD", 0.63, k.math("MULTIPLY", speckle.outputs["Fac"], 0.27))
    tint = k.math("MULTIPLY", faded, k.math("ADD", 0.81, k.math("MULTIPLY", rib, 0.19)))
    k.feed(surface.inputs["Base Color"], k.vscale(tuple(surface.inputs["Base Color"].default_value[:3]), tint))
    bump = k.node("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.35
    bump.inputs["Distance"].default_value = 0.045
    k.feed(bump.inputs["Height"], rib)
    k.feed(surface.inputs["Normal"], bump.outputs["Normal"])


class PilotMaterials:
    def __init__(self, polish):
        self.brick = dock_brick()
        self.concrete = weathered_mat(
            "concrete_formwork", (0.29, 0.276, 0.242), (0.12, 0.117, 0.098),
            0.91, scale=0.7, runoff=True,
        )
        self.steel = weathered_mat(
            "blackened_steel", (0.091, 0.107, 0.102), (0.22, 0.088, 0.044),
            0.78, metal=0.38, scale=1.1, runoff=True,
        )
        self.green = weathered_mat(
            "faded_maintenance_green", (0.15, 0.245, 0.182), (0.25, 0.119, 0.065),
            0.84, metal=0.23, scale=1.6, runoff=True,
        )
        self.ochre = weathered_mat(
            "weathered_quay_ochre", (0.48, 0.325, 0.123), (0.205, 0.078, 0.038),
            0.8, metal=0.18, scale=1.3, runoff=True,
        )
        self.copper = weathered_mat(
            "oxidized_busbar_copper", (0.41, 0.179, 0.075), (0.052, 0.19, 0.142),
            0.62, scale=1.0, metal=0.46,
        )
        self.asphalt = weathered_mat(
            "patched_asphalt", (0.085, 0.087, 0.083), (0.14, 0.134, 0.114), 0.96, scale=1.1,
        )
        self.paint = new_mat("faded_safety_lettering", (0.63, 0.55, 0.36), 0.94)[0]
        self.glass = lamp_mat("frosted_wire_glass", (0.28, 0.42, 0.36), 0.62, off=0.035)
        glass = next(node for node in self.glass.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
        glass.inputs["Roughness"].default_value = 0.67
        if polish:
            self.formwork = weathered_mat(
                "quay_formwork", (0.28, 0.253, 0.208), (0.145, 0.133, 0.11),
                0.88, scale=0.84, runoff=True,
            )
            self.tarmac = weathered_mat(
                "quay_aggregate", (0.086, 0.084, 0.076), (0.158, 0.14, 0.108),
                0.92, scale=0.56,
            )
            self.zinc = weathered_mat(
                "rolled_zinc", (0.21, 0.24, 0.218), (0.135, 0.152, 0.142),
                0.62, scale=1.65, metal=0.44,
            )
            self.iron = weathered_mat(
                "quay_riveted_iron", (0.105, 0.117, 0.111), (0.265, 0.115, 0.059),
                0.74, scale=1.35, metal=0.42, runoff=True,
            )
            self.skylight = lamp_mat("freight_wired_glass", (0.69, 0.49, 0.30), 0.29, off=0.015)
            self.finish_surfaces()

    def finish_surfaces(self):
        """Relaciona a rugosidade ao desgaste e usa grão direcional no aço."""
        for material in (
            self.concrete, self.steel, self.green, self.ochre, self.copper, self.asphalt,
            self.formwork, self.tarmac, self.zinc, self.iron,
        ):
            k = Kit(material.node_tree)
            surface = next(node for node in k.n if node.type == "BSDF_PRINCIPLED")
            wear = next(node for node in k.n if node.type == "TEX_NOISE")
            roughness = surface.inputs["Roughness"]
            finish = k.node("ShaderNodeMapRange")
            finish.inputs["From Min"].default_value = 0.25
            finish.inputs["From Max"].default_value = 0.78
            finish.inputs["To Min"].default_value = roughness.default_value - 0.16
            finish.inputs["To Max"].default_value = min(0.98, roughness.default_value + 0.08)
            k.feed(finish.inputs["Value"], wear.outputs["Fac"])
            k.feed(roughness, finish.outputs["Result"])

        # O relevo fino tem uma escala própria, além das manchas grandes de uso.
        for material, scale, strength, direction in (
            (self.formwork, 8.0, 0.19, (1.0, 1.0, 2.5)),
            (self.tarmac, 13.0, 0.25, (1.0, 1.0, 1.0)),
            (self.zinc, 10.0, 0.16, (0.45, 4.0, 2.0)),
            (self.iron, 7.0, 0.22, (1.0, 1.0, 0.55)),
        ):
            k = Kit(material.node_tree)
            surface = next(node for node in k.n if node.type == "BSDF_PRINCIPLED")
            position = k.node("ShaderNodeNewGeometry").outputs["Position"]
            noise = k.node("ShaderNodeTexNoise")
            noise.inputs["Scale"].default_value = scale
            k.feed(noise.inputs["Vector"], k.vmath("MULTIPLY", position, direction))
            grain = k.node("ShaderNodeBump")
            grain.inputs["Strength"].default_value = strength
            grain.inputs["Distance"].default_value = 0.045
            k.feed(grain.inputs["Height"], noise.outputs["Fac"])
            k.feed(grain.inputs["Normal"], surface.inputs["Normal"].links[0].from_socket)
            k.feed(surface.inputs["Normal"], grain.outputs["Normal"])

        k = Kit(self.steel.node_tree)
        surface = next(node for node in k.n if node.type == "BSDF_PRINCIPLED")
        brush = k.node("ShaderNodeTexNoise")
        brush.inputs["Scale"].default_value = 6.5
        local = k.node("ShaderNodeTexCoord").outputs["Generated"]
        k.feed(brush.inputs["Vector"], k.vmath("MULTIPLY", local, (0.25, 7.0, 9.0)))
        grain = k.node("ShaderNodeBump")
        grain.inputs["Strength"].default_value = 0.17
        grain.inputs["Distance"].default_value = 0.028
        k.feed(grain.inputs["Height"], brush.outputs["Fac"])
        k.feed(grain.inputs["Normal"], surface.inputs["Normal"].links[0].from_socket)
        k.feed(surface.inputs["Normal"], grain.outputs["Normal"])


class Materials:
    """Fosco e dessaturado: concreto, aço, cobre oxidado, ferrugem e tinta gasta."""

    def __init__(self, polish):
        self.pilot = PilotMaterials(polish)
        cool = (WARM, FLUOR, SODIUM)
        # Fachadas com janelas: tijolo, pedra e reboco na cidade velha,
        # concreto nos blocos e nas torres.
        self.brick = facade_mat("brick", (0.15, 0.068, 0.045))
        self.stone_f = facade_mat("stone_facade", (0.19, 0.172, 0.145))
        self.plaster = facade_mat("plaster", (0.24, 0.19, 0.125))
        self.facade = facade_mat("facade", (0.16, 0.157, 0.148), 0.36, palette=cool)
        self.facade_tall = facade_mat(
            "facade_tall",
            (0.105, 0.11, 0.118),
            0.42,
            palette=cool,
            floor_h=1.0,
            col_w=0.8,
        )
        # Galpões e fábricas: chapa de aço e janelas largas numa faixa alta.
        self.facade_ind = facade_mat(
            "facade_ind",
            (0.14, 0.148, 0.15),
            0.3,
            2.2,
            palette=(SODIUM, WARM, FLUOR),
            floor_h=3.0,
            col_w=1.8,
            zband=(0.55, 0.85),
            hband=(0.12, 0.88),
            metal=0.3,
        )
        # Oficinas modulares: portões de enrolar iluminados por dentro.
        self.workshop = facade_mat(
            "workshop",
            (0.2, 0.175, 0.13),
            0.6,
            2.0,
            palette=(FLUOR, WARM, FLUOR),
            floor_h=3.6,
            col_w=2.5,
            zband=(0.04, 0.55),
            hband=(0.2, 0.8),
        )
        # Estantes do armazém vertical: muitas luzes pequenas.
        self.rack = facade_mat(
            "rack",
            (0.06, 0.064, 0.07),
            0.55,
            2.6,
            palette=(FLUOR, FLUOR, WARM),
            floor_h=0.7,
            col_w=0.5,
            zband=(0.0, 0.2),
            hband=(0.1, 0.65),
        )
        self.concrete = weathered_mat("concrete", (0.19, 0.185, 0.172),
                                      (0.078, 0.062, 0.047), 0.9, scale=1.4, runoff=True)
        self.concrete_dark = weathered_mat("concrete_dark", (0.095, 0.093, 0.088),
                                           (0.045, 0.044, 0.042), 0.87, scale=1.8)
        self.sidewalk = wet_mat("sidewalk", (0.135, 0.132, 0.125), 0.35, 0.86, 0.46, joints=1.6)
        self.stone = weathered_mat("stone", (0.17, 0.155, 0.13),
                                   (0.065, 0.063, 0.056), 0.92, scale=1.1, runoff=True)
        self.quay = wet_mat("quay", (0.12, 0.113, 0.09), 0.19, 0.81, 0.31, joints=3.2)
        self.metal = new_mat("metal", (0.2, 0.21, 0.215), 0.5, 0.6)[0]
        self.metal_dark = new_mat("metal_dark", (0.06, 0.064, 0.068), 0.55, 0.5)[0]
        self.wire = new_mat("wire", (0.03, 0.03, 0.03), 0.7, 0.3)[0]
        self.trench = new_mat("trench", (0.03, 0.03, 0.029), 0.75, 0.2)[0]
        self.rust = weathered_mat("rust", (0.195, 0.086, 0.043),
                                  (0.084, 0.051, 0.032), 0.85, scale=1.65, metal=0.2)
        self.shed = weathered_mat("shed", (0.15, 0.16, 0.16), (0.096, 0.077, 0.059),
                                  0.54, scale=1.3, metal=0.45)
        self.verdigris = weathered_mat("verdigris", (0.055, 0.118, 0.1),
                                       (0.115, 0.172, 0.131), 0.65, scale=2.2, metal=0.18)
        self.slate = weathered_mat("slate", (0.044, 0.046, 0.051),
                                   (0.098, 0.095, 0.091), 0.72, scale=2.5)
        self.clay = weathered_mat("clay_roof", (0.14, 0.058, 0.037),
                                  (0.21, 0.12, 0.076), 0.85, scale=2.4)
        self.copper = weathered_mat("copper", (0.28, 0.13, 0.065),
                                    (0.125, 0.106, 0.086), 0.55, scale=1.2, metal=0.7)
        self.earth = new_mat("earth", (0.07, 0.064, 0.046), 0.95)[0]
        self.grass = new_mat("grass", (0.045, 0.058, 0.036), 0.95)[0]
        self.foliage = [
            weathered_mat("leaves", color, tuple(c * 3.4 for c in color), 0.94, scale=4)
            for color in (
                (0.026, 0.059, 0.031), (0.085, 0.1, 0.027),
                (0.16, 0.081, 0.019), (0.105, 0.034, 0.016),
            )
        ]
        self.enamel = weathered_mat("railway_red", (0.37, 0.042, 0.018),
                                    (0.12, 0.075, 0.045), 0.53, scale=2, metal=0.18)
        self.patina = weathered_mat("civic_copper", (0.034, 0.155, 0.14),
                                    (0.18, 0.235, 0.17), 0.48, scale=1.4, metal=0.26)
        self.limestone = new_mat("limestone", (0.55, 0.432, 0.29), 0.84)[0]
        self.night_glass = new_mat("night_glass", (0.015, 0.059, 0.094), 0.24, 0.35)[0]
        self.lantern = lamp_mat("pilot_light", SODIUM, 3.5, off=1.65)
        self.lab_glass = lamp_mat("instrument_glass", (0.15, 0.84, 0.95), 3.1, off=0.32)
        self.ballast = new_mat("ballast", (0.08, 0.072, 0.062), 0.95)[0]
        self.sleeper = new_mat("sleeper", (0.05, 0.04, 0.032), 0.9)[0]
        self.core_metal = new_mat("core_metal", (0.034, 0.037, 0.042), 0.38, 0.7)[0]
        self.crane = weathered_mat("crane", (0.39, 0.21, 0.041),
                                   (0.15, 0.085, 0.04), 0.65, scale=2.3, metal=0.25)
        self.barrier = new_mat("barrier", (0.5, 0.46, 0.38), 0.7)[0]
        self.hull = new_mat("hull", (0.11, 0.045, 0.032), 0.7, 0.25)[0]
        self.rock = new_mat("rock", (0.1, 0.096, 0.09), 0.95)[0]
        self.cap = new_mat("beacon_cap", (0.08, 0.04, 0.03), 0.6)[0]
        self.containers = [
            new_mat("box_rust", (0.27, 0.065, 0.035), 0.75, 0.25)[0],
            new_mat("box_olive", (0.07, 0.13, 0.08), 0.75, 0.25)[0],
            new_mat("box_ochre", (0.4, 0.24, 0.06), 0.75, 0.25)[0],
            new_mat("box_slate", (0.055, 0.09, 0.13), 0.75, 0.25)[0],
            new_mat("box_steel", (0.2, 0.2, 0.19), 0.75, 0.25)[0],
        ]
        if polish:
            for material in self.containers:
                finish_container(material)
        self.ground = wet_mat("ground", (0.075, 0.075, 0.076), 0.35, 0.9)
        self.road = wet_mat("road", (0.052, 0.051, 0.049), 0.115, 0.68, scale=0.29)
        self.plaza = wet_mat(
            "plaza", (0.13, 0.128, 0.12), 0.5, 0.9, scale=0.2, joints=4.0
        )
        self.paint = new_mat("paint", (0.42, 0.4, 0.34), 0.6)[0]
        self.water = water_mat(polish)
        self.lamp_sodium = lamp_mat("lamp_sodium", SODIUM, 22.0)
        self.lamp_warm = lamp_mat("lamp_warm", WARM, 18.0)
        self.lamp_fluor = lamp_mat("lamp_fluor", FLUOR, 6.0)
        self.tail_light = glow_mat("tail_light", (1, 0.035, 0.008), 5)
        self.headlight = glow_mat("headlight", (1, 0.86, 0.61), 12)
        # Vidro de telhado e frestas: luz interna, quente.
        self.skylight = lamp_mat("skylight", WARM, 3.0, off=0.0)
        self.screen = lamp_mat("screen", FLUOR, 5.0, off=0.04)
        self.aurora = glow_mat("aurora", AURORA_WHITE, 5.0)
        self.aurora_core = glow_mat("aurora_core", AURORA_WHITE, 20.0)


# ------------------------------------------------------------------ meshes
def finish(bm, name, smooth_sides=False, smooth_all=False):
    me = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    for poly in me.polygons:
        poly.use_smooth = smooth_all or (smooth_sides and abs(poly.normal.z) < 0.5)
    me.materials.append(None)
    return me


def mk_crown():
    """Um único grupo de ramos instanciado com rotações e escalas distintas."""
    rng = random.Random(571)
    bm = bmesh.new()
    for i in range(29):
        # Distribuição em espiral na esfera para quebrar o contorno da copa.
        z = 1 - 2 * (i + 0.5) / 29
        r = math.sqrt(1 - z * z)
        offset = Vector((r * math.cos(i * 2.4), r * math.sin(i * 2.4), z))
        offset *= rng.uniform(0.22, 0.38)
        branch = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=rng.uniform(0.14, 0.24))
        for vert in branch["verts"]:
            vert.co = vert.co * rng.uniform(0.66, 1.31) + offset
    return finish(bm, "crown")


def mk_cube():
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.translate(bm, vec=(0, 0, 0.5), verts=bm.verts)
    return finish(bm, "cube")


def mk_cyl(name, segs, r1=0.5, r2=0.5):
    """Cilindro/tronco de altura 1 com a base em z = 0."""
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=segs,
        radius1=r1,
        radius2=r2,
        depth=1.0,
    )
    bmesh.ops.translate(bm, vec=(0, 0, 0.5), verts=bm.verts)
    return finish(bm, name, smooth_sides=segs > 8)


def mk_sphere(name, hemi=False):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=14, radius=0.5)
    if hemi:
        bmesh.ops.delete(
            bm, geom=[v for v in bm.verts if v.co.z < -1e-4], context="VERTS"
        )
    return finish(bm, name, smooth_all=True)


def mk_torus(name, tube, segs=64, sides=10):
    """Toro de diâmetro 1 (raio maior 0.5) centrado em z = 0."""
    bm = bmesh.new()
    rows = []
    for i in range(segs):
        a = 2 * math.pi * i / segs
        row = []
        for j in range(sides):
            b = 2 * math.pi * j / sides
            rr = 0.5 + tube * math.cos(b)
            row.append(
                bm.verts.new((rr * math.cos(a), rr * math.sin(a), tube * math.sin(b)))
            )
        rows.append(row)
    for i in range(segs):
        for j in range(sides):
            bm.faces.new(
                (
                    rows[i][j],
                    rows[(i + 1) % segs][j],
                    rows[(i + 1) % segs][(j + 1) % sides],
                    rows[i][(j + 1) % sides],
                )
            )
    return finish(bm, name, smooth_all=True)


def mk_annulus(name, r_in, r_out, z=0.0, segs=128):
    bm = bmesh.new()
    inner, outer = [], []
    for i in range(segs):
        a = 2 * math.pi * i / segs
        inner.append(bm.verts.new((r_in * math.cos(a), r_in * math.sin(a), z)))
        outer.append(bm.verts.new((r_out * math.cos(a), r_out * math.sin(a), z)))
    for i in range(segs):
        j = (i + 1) % segs
        bm.faces.new((inner[i], outer[i], outer[j], inner[j]))
    return finish(bm, name)


def mk_prism(name, profile):
    """Prisma com o perfil (x, z) no plano XZ e profundidade 1 em Y."""
    bm = bmesh.new()
    front = [bm.verts.new((x, -0.5, z)) for x, z in profile]
    back = [bm.verts.new((x, 0.5, z)) for x, z in profile]
    bm.faces.new(front)
    bm.faces.new(back[::-1])
    for i in range(len(profile)):
        j = (i + 1) % len(profile)
        bm.faces.new((front[i], back[i], back[j], front[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return finish(bm, name)


def mk_lathe(name, profile, segs=36):
    """Superfície de revolução aberta, com o perfil (raio, z)."""
    bm = bmesh.new()
    rings = []
    for r, z in profile:
        rings.append(
            [
                bm.verts.new(
                    (
                        r * math.cos(2 * math.pi * i / segs),
                        r * math.sin(2 * math.pi * i / segs),
                        z,
                    )
                )
                for i in range(segs)
            ]
        )
    for lo, hi in pairwise(rings):
        for i in range(segs):
            j = (i + 1) % segs
            bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
    return finish(bm, name, smooth_all=True)


def ccw(poly):
    """Polígono no sentido anti-horário (paredes com a normal para fora)."""
    area = sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in pairwise([*poly, poly[0]]))
    return list(poly) if area > 0 else list(reversed(poly))


def mk_poly(name, poly, z):
    """Polígono plano (côncavo serve) na altura z."""
    bm = bmesh.new()
    face = bm.faces.new([bm.verts.new((x, y, z)) for x, y in ccw(poly)])
    bmesh.ops.triangulate(bm, faces=[face])
    return finish(bm, name)


def mk_walls(name, poly, z0, z1):
    """Paredes verticais em volta de um polígono: muralha do cais e do planalto."""
    bm = bmesh.new()
    pts = ccw(poly)
    lo = [bm.verts.new((x, y, z0)) for x, y in pts]
    hi = [bm.verts.new((x, y, z1)) for x, y in pts]
    for i in range(len(pts)):
        j = (i + 1) % len(pts)
        bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
    return finish(bm, name)


def mk_ribbon(name, points, width, lift=0.03):
    """Faixa achatada ao longo de uma linha, seguindo a altura do chão."""
    bm = bmesh.new()
    left, right = [], []
    for i, p in enumerate(points):
        a, b = points[max(i - 1, 0)], points[min(i + 1, len(points) - 1)]
        # A bissetriz mantém a largura do asfalto também no vértice da curva.
        entering, leaving = (p - a).normalized(), (b - p).normalized()
        t = (entering + leaving).normalized()
        scale = max(t.dot(entering), t.dot(leaving), 0.5)
        s = Vector((-t.y, t.x, 0.0)) * (width / 2 / scale)
        z = ground_z(p) + lift
        left.append(bm.verts.new((p.x + s.x, p.y + s.y, z)))
        right.append(bm.verts.new((p.x - s.x, p.y - s.y, z)))
    for i in range(len(points) - 1):
        bm.faces.new((left[i], right[i], right[i + 1], left[i + 1]))
    return finish(bm, name)


def mk_dashes(name, points, width=0.16, dash=1.8, gap=2.2, lift=0.05, *, junctions=()):
    """Traços ao longo de uma linha: faixa de pista ou dormentes (traço largo)."""
    bm = bmesh.new()
    pts = resample(points, 0.3)
    run = 0.0
    for a, b in pairwise(pts):
        seg = (b - a).length
        if (run % (dash + gap)) < dash and seg > 0 and all(
            math.hypot(a.x - x, a.y - y) > 5.2 for x, y in junctions
        ):
            t = Vector((b.x - a.x, b.y - a.y, 0.0)).normalized()
            s = Vector((-t.y, t.x, 0.0)) * (width / 2)
            za, zb = ground_z(a) + lift, ground_z(b) + lift
            bm.faces.new(
                (
                    bm.verts.new((a.x + s.x, a.y + s.y, za)),
                    bm.verts.new((a.x - s.x, a.y - s.y, za)),
                    bm.verts.new((b.x - s.x, b.y - s.y, zb)),
                    bm.verts.new((b.x + s.x, b.y + s.y, zb)),
                )
            )
        run += seg
    return finish(bm, name)


def plane_mesh(name):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(None)
    return me


# ------------------------------------------------------------------ scene state
class City:
    def __init__(self, seed, look, *, service_additions=True):
        self.scene = bpy.context.scene
        self.rng = random.Random(seed)
        self.look = look
        self.polish = look != "legacy"
        self.service_additions = self.polish and service_additions
        self.m = Materials(self.polish)
        self.cube = mk_cube()
        self.cyl = mk_cyl("cyl", 28)
        self.cyl8 = mk_cyl("cyl8", 8)
        self.pyramid = mk_cyl("pylon", 4, 0.5, 0.12)
        self.frustum = mk_cyl("frustum", 32, 0.5, 0.32)
        self.spire_top = mk_cyl("spire_top", 32, 0.5, 0.17)
        self.crown = mk_crown()
        self.sphere = mk_sphere("sphere")
        self.hemi = mk_sphere("hemi", hemi=True)
        self.torus_thin = mk_torus("torus_thin", 0.025)
        self.torus = mk_torus("torus", 0.06)
        # Dente de telhado em serra (face vertical em +X) e telhado de duas águas.
        self.wedge = mk_prism("wedge", [(-0.5, 0.0), (0.5, 0.0), (0.5, 1.0)])
        self.gable = mk_prism("gable", [(-0.5, 0.0), (0.5, 0.0), (0.0, 1.0)])
        self.cooling = mk_lathe(
            "cooling",
            [
                (0.5, 0.0),
                (0.44, 0.15),
                (0.385, 0.32),
                (0.35, 0.5),
                (0.338, 0.66),
                (0.343, 0.78),
                (0.357, 0.9),
                (0.372, 1.0),
            ],
        )
        self.occupied = []  # (x, y, raio) de tudo que já ocupa o chão
        self.segments = []  # (a, b, meia_largura) de ruas retas e pontes
        self.switch_lights = []  # luzes que só acendem com a cidade restaurada
        self.vents = []  # saídas de vapor projetadas para animação no mapa
        self.signals = []  # (setor, tipo, ponto) das luzes de sinalização
        self.rects = []  # quarteirões: (cx, cy, ux, uy, meia largura, meio fundo)
        self._indexed = None
        self._grids = ({}, {}, {})

    # --- primitivas
    def add(self, mesh, loc, scale=(1, 1, 1), mat=None, did=None, rot=(0, 0, 0)):
        obj = bpy.data.objects.new(mesh.name, mesh)
        self.scene.collection.objects.link(obj)
        obj.location = loc
        obj.scale = scale
        obj.rotation_euler = rot
        if mat is not None:
            slot = obj.material_slots[0]
            slot.link = "OBJECT"
            slot.material = mat
        obj["district"] = did or ""
        return obj

    def box(self, x, y, z, w, d, h, mat, did=None, rz=0.0):
        return self.add(self.cube, (x, y, z), (w, d, h), mat, did, (0, 0, rz))

    def cylinder(self, x, y, z, r, h, mat, did=None, mesh=None):
        return self.add(mesh or self.cyl, (x, y, z), (2 * r, 2 * r, h), mat, did)

    def ring(self, x, y, z, r, mat, did=None, thick=False, rot=(0, 0, 0)):
        mesh = self.torus if thick else self.torus_thin
        return self.add(mesh, (x, y, z), (2 * r, 2 * r, 2 * r), mat, did, rot)

    def flat_ring(self, x, y, z, r, width, mat, did=None):
        mesh = mk_annulus("strip", r - width / 2, r + width / 2, 0.0)
        return self.add(mesh, (x, y, z), mat=mat, did=did)

    def beacon(self, x, y, z, did=None, signal=None):
        """Luminária de sinalização, apagada no render.

        Com `signal` (id do setor dono), o ponto vai para o JSON e o jogo acende a
        luz conforme o progresso: operação, falha ou bloqueio de AURORA.
        """
        self.add(self.sphere, (x, y, z), (0.55, 0.55, 0.55), self.m.cap, did)
        if signal:
            kind = "lockdown" if signal == ORACLE else "mast"
            self.signals.append((signal, kind, Vector((x, y, z))))

    def rod(self, p, q, r, mat, did=None, mesh=None):
        """Cilindro de p até q: pernas de treliça, cabos e tubos."""
        v = q - p
        if v.length < 1e-4:
            return None
        return self.add(
            mesh or self.cyl8,
            p,
            (2 * r, 2 * r, v.length),
            mat,
            did,
            v.to_track_quat("Z", "Y").to_euler(),
        )

    def beam(self, p, q, width, thick, mat, did=None):
        """Viga retangular de p até q: esteiras, braços de guindaste."""
        v = q - p
        quat = v.to_track_quat("X", "Z")
        base = (p + q) / 2 - quat @ Vector((0.0, 0.0, thick / 2))
        return self.add(
            self.cube, base, (v.length, width, thick), mat, did, quat.to_euler()
        )

    def fbox(self, f, du, dv, z, wu, wv, h, mat, did=None, turn=0.0):
        """Caixa no referencial local de um setor (u para fora do anel)."""
        p = f.at(du, dv)
        return self.box(p.x, p.y, z, wu, wv, h, mat, did, f.rz + turn)

    def fadd(self, f, mesh, du, dv, z, scale, mat, did=None, turn=0.0):
        p = f.at(du, dv)
        return self.add(mesh, (p.x, p.y, z), scale, mat, did, (0, 0, f.rz + turn))

    def light(
        self,
        loc,
        color,
        energy,
        did=None,
        cutoff=22.0,
        radius=0.4,
        always=False,
        shadow=False,
    ):
        data = bpy.data.lights.new("lamp", "POINT")
        data.energy = energy
        data.color = color
        data.shadow_soft_size = radius
        data.use_shadow = shadow
        try:
            data.use_custom_distance = True
            data.cutoff_distance = cutoff
        except AttributeError:
            pass
        obj = bpy.data.objects.new("lamp", data)
        self.scene.collection.objects.link(obj)
        obj.location = loc
        obj["district"] = did or ""
        if not always:
            self.switch_lights.append(obj)
        return obj

    def streetlamp(self, x, y, did, color=SODIUM, energy=600.0, h=4.2):
        self.cylinder(x, y, 0, 0.12, h, self.m.metal, did, self.cyl8)
        self.box(x, y, h, 0.7, 0.7, 0.25, self.m.lamp_sodium, did)
        self.light((x, y, h - 0.4), color, energy, did, cutoff=16.0)

    # --- ocupação do chão
    GRID = 8.0

    def _cells(self, x0, y0, x1, y1):
        g = self.GRID
        for i in range(math.floor(x0 / g), math.floor(x1 / g) + 1):
            for j in range(math.floor(y0 / g), math.floor(y1 / g) + 1):
                yield (i, j)

    def _index(self):
        """Grade de busca das ruas, terrenos e quarteirões já ocupados."""
        size = (len(self.segments), len(self.occupied), len(self.rects))
        if size != self._indexed:
            seg, occ, rect = {}, {}, {}
            for s in self.segments:
                (ax, ay), (bx, by), hw = s
                r = hw + 5.0
                for c in self._cells(
                    min(ax, bx) - r, min(ay, by) - r, max(ax, bx) + r, max(ay, by) + r
                ):
                    seg.setdefault(c, []).append(s)
            for o in self.occupied:
                ox, oy, orad = o
                r = orad + 5.0
                for c in self._cells(ox - r, oy - r, ox + r, oy + r):
                    occ.setdefault(c, []).append(o)
            for q in self.rects:
                cx, cy, _, _, hu, hv = q
                r = math.hypot(hu, hv) + 5.0
                for c in self._cells(cx - r, cy - r, cx + r, cy + r):
                    rect.setdefault(c, []).append(q)
            self._grids = (seg, occ, rect)
            self._indexed = size
        return self._grids

    def blocked(self, x, y, pad_road, pad_occ):
        """True se o ponto cai numa rua, num terreno ocupado ou num quarteirão."""
        seg, occ, rect = self._index()
        key = (math.floor(x / self.GRID), math.floor(y / self.GRID))
        for a, b, hw in seg.get(key, ()):
            if L.seg_dist(x, y, a, b) < hw + pad_road:
                return True
        for ox, oy, orad in occ.get(key, ()):
            if math.hypot(x - ox, y - oy) < orad + pad_occ:
                return True
        for cx, cy, ux, uy, hu, hv in rect.get(key, ()):
            du = (x - cx) * ux + (y - cy) * uy
            dv = -(x - cx) * uy + (y - cy) * ux
            if abs(du) < hu + pad_occ and abs(dv) < hv + pad_occ:
                return True
        return False

    def free(self, x, y, rad, gap=0.9, plateau=None):
        """Chão livre para um objeto de raio `rad` (no planalto só se plateau)."""
        if not L.on_land(x, y):
            return False
        if plateau is not None and L.on_plateau(x, y) != plateau:
            return False
        return not self.blocked(x, y, rad + 0.6, rad + gap)

    def claim(self, x, y, rad):
        self.occupied.append((x, y, rad))

    def claim_rect(self, f, hu, hv):
        self.rects.append((f.c.x, f.c.y, f.u.x, f.u.y, hu, hv))

    def road(self, points, hw):
        for a, b in pairwise(points):
            self.segments.append(((a[0], a[1]), (b[0], b[1]), hw))


class Frame:
    """Eixos de um setor: u aponta para fora do anel (a entrada fica em -u)."""

    def __init__(self, c, n):
        self.c = Vector((c.x, c.y, 0.0))
        self.u = Vector((n.x, n.y, 0.0)).normalized()
        self.v = Vector((-self.u.y, self.u.x, 0.0))
        self.rz = math.atan2(self.u.y, self.u.x)

    def at(self, du, dv, z=0.0):
        p = self.c + self.u * du + self.v * dv
        return Vector((p.x, p.y, z))


# ------------------------------------------------------------------ terreno
def build_terrain(city):
    """Terra firme, cais, mar, o planalto de AURORA e as rampas com portões."""
    m = city.m
    for i, land in enumerate(L.LANDS):
        city.add(mk_poly(f"land{i}", land, 0.0), (0, 0, 0), mat=m.ground)
        city.add(mk_walls(f"quay{i}", land, -3.0, 0.0), (0, 0, 0), mat=m.quay)
    city.add(plane_mesh("sea"), (0, 0, -1.2), (460, 320, 1), m.water)

    city.add(mk_poly("plateau", L.PLATEAU, PLATEAU_H), (0, 0, 0), mat=m.plaza)
    city.add(
        mk_walls("plateau_wall", L.PLATEAU, -0.5, PLATEAU_H), (0, 0, 0), mat=m.stone
    )
    tops = [V(top) for _, top in L.RAMPS]
    ring = [*L.PLATEAU, L.PLATEAU[0]]
    for a, b in pairwise(ring):
        # Mureta na borda do planalto, aberta nas rampas
        pa, pb = V(a, PLATEAU_H + 0.35), V(b, PLATEAU_H + 0.35)
        n = max(1, math.ceil((pb - pa).length / 4.0))
        for i in range(n):
            p, q = pa.lerp(pb, i / n), pa.lerp(pb, (i + 1) / n)
            mid = (p + q) / 2
            if min((mid.xy - t.xy).length for t in tops) > 4.5:
                city.beam(p, q, 0.55, 0.7, m.concrete)

    for foot, top in L.RAMPS:
        a = V(foot, 0.08 - 0.25)
        b = V(top, PLATEAU_H + 0.02 - 0.25)
        city.beam(a, b, L.RAMP_W, 0.5, m.road)
        d = (b - a).normalized()
        side = Vector((-d.y, d.x, 0.0))
        for s in (-1, 1):
            off = side * s * (L.RAMP_W / 2 + 0.25)
            city.beam(
                a + off + Vector((0, 0, 0.45)),
                b + off + Vector((0, 0, 0.45)),
                0.45,
                0.9,
                m.concrete,
            )
        city.road([foot, top], L.RAMP_W / 2)
        # Portão de AURORA no alto da rampa: as luzes de bloqueio ficam vermelhas
        # até o fim da campanha.
        gate = b + d * 0.8
        z0 = PLATEAU_H
        for s in (-1, 1):
            g = gate + side * s * (L.RAMP_W / 2 + 0.7)
            city.box(
                g.x, g.y, z0, 1.0, 1.0, 4.4, m.metal_dark, ORACLE, math.atan2(d.y, d.x)
            )
            city.beacon(g.x, g.y, z0 + 4.7, ORACLE, signal=ORACLE)
            city.box(g.x, g.y, z0 + 3.4, 0.5, 0.5, 0.35, m.lamp_sodium, ORACLE)
        city.box(
            gate.x,
            gate.y,
            z0 + 4.0,
            0.5,
            L.RAMP_W + 2.2,
            0.5,
            m.metal_dark,
            ORACLE,
            math.atan2(d.y, d.x),
        )
        city.light((gate.x, gate.y, z0 + 3.0), SODIUM, 900, ORACLE, cutoff=14)
        city.claim(gate.x, gate.y, 3.6)


def river_crossings(points):
    """Pontos onde a linha atravessa o canal e a direção nesse trecho."""
    out = []
    for a, b in pairwise(points):
        for c, e in pairwise(L.RIVER):
            d1 = (b[0] - a[0], b[1] - a[1])
            d2 = (e[0] - c[0], e[1] - c[1])
            den = d1[0] * d2[1] - d1[1] * d2[0]
            if abs(den) < 1e-9:
                continue
            t = ((c[0] - a[0]) * d2[1] - (c[1] - a[1]) * d2[0]) / den
            u = ((c[0] - a[0]) * d1[1] - (c[1] - a[1]) * d1[0]) / den
            if 0 <= t <= 1 and 0 <= u <= 1:
                p = Vector((a[0] + t * d1[0], a[1] + t * d1[1], 0.0))
                out.append((p, Vector((d1[0], d1[1], 0.0)).normalized()))
    return out


def bridge(city, p, d, width):
    m = city.m
    half = L.RIVER_W / 2 + 2.6
    a, b = p - d * half, p + d * half
    city.beam(
        a + Vector((0, 0, -0.45)),
        b + Vector((0, 0, -0.45)),
        width + 1.0,
        1.0,
        m.concrete_dark,
    )
    side = Vector((-d.y, d.x, 0.0))
    for s in (-1, 1):
        off = side * s * (width / 2 + 0.35)
        # Arco metálico rebitado, com tirantes verticais.
        curve = []
        for i in range(11):
            t = i / 10
            foot = a.lerp(b, t) + off + Vector((0, 0, 0.8))
            top = foot + Vector((0, 0, 11 * t * (1 - t)))
            city.rod(foot, top, 0.075, m.metal)
            curve.append(top)
        for start, end in pairwise(curve):
            city.rod(start, end, 0.19, m.enamel)
        city.beam(
            a + off + Vector((0, 0, 0.55)),
            b + off + Vector((0, 0, 0.55)),
            0.25,
            0.7,
            m.metal,
        )
        for end in (a, b):
            post = end + off
            city.cylinder(post.x, post.y, 0.1, 0.19, 1.54, m.metal, mesh=city.cyl8)
            city.cylinder(post.x, post.y, 1.64, 0.22, 0.4, m.lantern, mesh=city.cyl8)
            city.light((post.x, post.y, 2.2), WARM, 98, cutoff=6, always=True)
    for t in (0.3, 0.7):
        q = a.lerp(b, t)
        city.box(
            q.x,
            q.y,
            -1.6,
            1.4,
            width * 0.8,
            1.2,
            m.concrete_dark,
            None,
            math.atan2(d.y, d.x),
        )


def build_road(city, points, width, lane=True):
    """Avenida com faixa central, pontes sobre o canal e registro de ocupação."""
    m = city.m
    pts = [V(p) for p in points]
    city.add(mk_ribbon("curbs", pts, width + 1.6, lift=0.015), (0, 0, 0), mat=m.sidewalk)
    city.add(mk_ribbon("road", pts, width, lift=0.03), (0, 0, 0), mat=m.road)
    if lane and width >= 4.0:
        city.add(mk_dashes("lane", pts, junctions=L.JUNCTIONS), (0, 0, 0), mat=m.paint)
        for side in (-1, 1):
            edge = L.offset_line(points, side * (width / 2 - 0.28))
            stripe = mk_dashes("edge", edge, width=0.086, gap=0, junctions=L.JUNCTIONS)
            city.add(stripe, (0, 0, 0), mat=m.barrier)
    city.road(points, width / 2 + 0.8)
    for p, d in river_crossings(points):
        bridge(city, p, d, width)


def streetlamps_along(city, points, width, district_of, spacing=11.0):
    pts = resample(points, 0.5)
    run, side = spacing / 2, 1
    for a, b in pairwise(pts):
        run += (b - a).length
        if run < spacing:
            continue
        run = 0.0
        t = Vector((b.x - a.x, b.y - a.y, 0.0)).normalized()
        q = b + Vector((-t.y, t.x, 0.0)) * side * (width / 2 + 1.85)
        side = -side
        plateau = L.on_plateau(q.x, q.y)
        if L.ramp_height(q.x, q.y) is not None or not city.free(
            q.x, q.y, 0.3, 0.3, plateau
        ):
            continue
        z = PLATEAU_H if plateau else 0.0
        did = district_of(q.x, q.y)
        city.cylinder(q.x, q.y, z, 0.12, 4.2, city.m.metal, did, city.cyl8)
        head = q.lerp(b, 1.7 / (q - b).length)
        city.rod(V(q, z + 4), V(head, z + 4.45), 0.065, city.m.metal, did, city.cyl8)
        rz = math.atan2(t.y, t.x)
        city.box(head.x, head.y, z + 4.4, 0.42, 0.94, 0.13, city.m.metal_dark, did, rz)
        bulb = city.m.lantern if side < 0 else city.m.lamp_sodium
        city.box(head.x, head.y, z + 4.27, 0.38, 0.85, 0.13, bulb, did, rz)
        city.light((head.x, head.y, z + 4.1), SODIUM, 600, did, cutoff=14)
        if side < 0:
            city.light((head.x, head.y, z + 4.1), SODIUM, 480, did, cutoff=10, always=True)
        city.claim(q.x, q.y, 0.5)


def build_streets(city):
    """Asfalto, calçadas e travessias de pedestres nos acessos ao mercado."""
    for width, pts in L.ROADS:
        build_road(city, pts, width)
    # Faixas paralelas ao fluxo dos veículos, recuadas da boca do cruzamento.
    for x, y, w, direction in (
        (-10.5, 20, 4, (1, 0)), (12.5, 20, 4, (1, 0)),
        (-15, -1.5, 3.6, (0, 1)), (17, -1.5, 4.2, (0, 1)),
        (-32, 29, 4, (0, 1)), (17, 29, 4.2, (0, 1)),
        (-49, 17, 4.4, (0, 1)), (39, 15, 4.2, (0, 1)),
    ):
        f = Frame(V((x, y)), V(direction))
        for i in range(6):
            city.fbox(f, 0, (i - 2.5) * w / 6.5, 0.14, 1.45, 0.31, 0.015, city.m.paint)
    # Eixo do campus: da rampa leste até o portão da torre
    spine = [L.RAMPS[0][1], (55.5, 55.0), (51.0, L.SPINE_Y), L.ORACLE_NODE]
    build_road(city, spine, 3.8, lane=False)
    build_road(city, L.NORTH_GATE, 3.8, lane=False)
    for _, (x, y), node in L.CORE:
        gate = (x, y + math.copysign(5, L.SPINE_Y - y))
        build_road(city, [node, gate], 2.5, lane=False)


def build_rail(city):
    m = city.m
    pts = resample(L.RAIL, 1.5)
    city.add(mk_ribbon("ballast", pts, 6.4, lift=0.02), (0, 0, 0), mat=m.ballast)
    for off in (-1.3, 1.3):
        track = resample(L.offset_line(L.RAIL, off), 1.5)
        city.add(
            mk_dashes("sleepers", track, 2.4, 0.3, 0.5, lift=0.06),
            (0, 0, 0),
            mat=m.sleeper,
        )
        for r in (-0.6, 0.6):
            rail = resample(L.offset_line(L.RAIL, off + r), 1.5)
            city.add(mk_ribbon("rail", rail, 0.16, lift=0.12), (0, 0, 0), mat=m.metal)
    city.road(L.RAIL, 3.4)
    # Desvio do pátio de cargas, com vagões parados
    yard = resample(L.RAIL_YARD, 1.5)
    city.add(mk_ribbon("ballast", yard, 3.2, lift=0.02), (0, 0, 0), mat=m.ballast)
    city.add(
        mk_dashes("sleepers", yard, 2.4, 0.3, 0.5, lift=0.06), (0, 0, 0), mat=m.sleeper
    )
    for r in (-0.6, 0.6):
        rail = resample(L.offset_line(L.RAIL_YARD, r), 1.5)
        city.add(mk_ribbon("rail", rail, 0.16, lift=0.12), (0, 0, 0), mat=m.metal)
    city.road(L.RAIL_YARD, 2.0)
    # Passagem de nível. A laje cobre os dormentes e deixa o trilho à vista.
    x, y = L.CROSSING
    city.box(x, y, 0.145, 6.8, 6.4, 0.035, m.concrete)
    for side in (-1, 1):
        sx, sy = x + side * 3.15, y - side * 4.2
        city.box(sx, sy, 0, 0.23, 0.23, 3.1, m.metal)
        city.box(sx, sy, 2.5, 0.8, 0.45, 0.95, m.metal_dark)
        city.box(sx, sy - 0.24, 2.78, 0.42, 0.09, 0.42, m.lantern)
        city.box(x + side * 1.3, sy, 0.135, 2.35, 0.32, 0.025, m.paint)
        city.claim(sx, sy, 0.6)
        city.box(L.RAIL[-1][0], y + side * 1.3, 0.2, 0.4, 2.25, 0.86, m.barrier)
    a, b = L.RAIL_YARD[:2]
    rng = random.Random(11)
    x = a[0] + 4.0
    while x < b[0] - 4.0:
        if rng.random() < 0.8:
            city.box(
                x,
                a[1],
                0.35,
                6.0,
                2.5,
                2.6,
                rng.choice(m.containers[:3] + [m.rust]),
                "ninho-listas",
            )
        x += 6.8
    for x in (114.0, 120.8, 127.6):
        y = L.RAIL[0][1] + 1.3
        city.box(
            x,
            y,
            0.35,
            6.0,
            2.5,
            2.6,
            rng.choice([m.rust, m.containers[1]]),
            None,
            0,
        )


def harbor_life(city):
    """Rebocador na bacia, boias de sinalização e veículos na pista de serviço."""
    m = city.m
    # Defensas de borracha, cabeços de amarração e luzes de balizamento.
    for x0, x1, y in ((-35, -4, -24), (-3, 28, -59)):
        for x in range(x0, x1, 3):
            city.box(x, y, -1.18, 0.51, 0.42, 1.25, m.wire)
            city.cylinder(x, y + 0.42, 0, 0.23, 0.46, m.metal_dark)
            city.cylinder(x, y + 0.42, 0.46, 0.31, 0.13, m.crane)
            if (x - x0) % 9 == 0:
                city.box(x, y - 0.23, -0.21, 0.35, 0.12, 0.19, m.lantern)
                city.light((x, y - 0.6, -0.08), SODIUM, 55, cutoff=4, always=True)
    f = Frame(V((-27, -46)), V((0.91, 0.42)))
    hull = [(-2, -4.6), (2, -4.6), (2.2, 2.7), (1.6, 4.2), (0, 5.4), (-1.6, 4.2), (-2.2, 2.7)]
    city.fadd(f, mk_walls("tug", hull, -1.4, 0.26), 0, 0, 0, (1, 1, 1), m.enamel)
    city.fadd(f, mk_poly("tug_deck", hull, 0.26), 0, 0, 0, (1, 1, 1), m.slate)
    for z, w, h, mat in ((0.26, 3.2, 1.2, m.limestone), (1.46, 3, 0.85, m.lantern),
                        (2.31, 3.55, 0.24, m.patina)):
        city.fbox(f, 0, 0.8, z, w, 3.7, h, mat)
    funnel = f.at(0, -2)
    city.cylinder(funnel.x, funnel.y, 0.26, 0.66, 3, m.crane)
    city.cylinder(funnel.x, funnel.y, 3.26, 0.68, 0.6, m.slate)
    for side in (-1, 1):
        for v in range(-4, 4):
            city.fbox(f, 1.87 * side, v, 0.26, 0.07, 0.07, 0.68, m.metal)
            if v < 2:
                city.add(city.torus, f.at(2.17 * side, v, -0.47), (0.86, 0.86, 0.86),
                         m.wire, rot=(0, math.pi / 2, f.rz))
        city.fbox(f, 1.87 * side, -0.5, 0.9, 0.08, 7.08, 0.07, m.metal)
    for u in (-1.1, -0.4, 0.4, 1.1):
        city.fbox(f, u, -1.06, 1.46, 0.13, 0.12, 0.86, m.slate)
    city.vents.append((V(funnel, 3.86), 0.4))
    city.light(f.at(0, 3, 2.5), WARM, 280, cutoff=10, always=True)
    for x, y in ((-33, -34), (-21, -57), (-35, -62), (5, -64)):
        city.cylinder(x, y, -1.4, 0.61, 0.99, m.enamel)
        city.cylinder(x, y, -0.41, 0.27, 0.8, m.lantern)
        city.light((x, y, 0.25), SODIUM, 90, cutoff=5, always=True)
    # O sentido do segmento define a rotação e a mão direita da pista.
    for a, b, mat in (
        ((-28, -19), (-15, -19), m.enamel), ((8, -19), (-15, -19), m.limestone),
        ((-15, -6), (-15, 12), m.crane), ((39, 34), (39, 20), m.enamel),
        (L.BOULEVARD[2], L.BOULEVARD[3], m.crane),
        (L.BOULEVARD[5], L.BOULEVARD[4], m.enamel),
        (L.BOULEVARD[2], L.BOULEVARD[1], m.limestone),
        ((-65, -52), (-100, -52), m.crane), ((69, -6), (69, -30), m.crane),
        ((17, 20), (17, -6), m.slate), ((39, 20), (69, 20), m.metal),
        ((-32, -6), (-32, 12), m.metal), ((-49, -6), (-49, 12), m.patina),
        ((17, 20), (-15, 20), m.night_glass), ((-61, -23.5), (-61, -48), m.metal),
    ):
        d = (V(b) - V(a)).normalized()
        car = Frame((V(a) + V(b)) / 2 + Vector((d.y, -d.x, 0)) * 1.04, d)
        city.fbox(car, 0, 0, 0.19, 3.35, 1.44, 0.65, mat)
        city.fbox(car, -0.22, 0, 0.84, 2.1, 1.32, 0.56, m.night_glass)
        city.fbox(car, -0.22, 0, 1.4, 1.91, 1.34, 0.12, mat)
        for side in (-1, 1):
            for u in (-1.07, 1.07):
                city.rod(car.at(u, side * 0.61, 0.35), car.at(u, side * 0.77, 0.35),
                         0.32, m.wire)
            city.fbox(car, 1.7, side * 0.49, 0.46, 0.1, 0.33, 0.21, m.headlight)
            city.fbox(car, -1.7, side * 0.49, 0.46, 0.1, 0.37, 0.19, m.tail_light)
        city.light(car.at(2.5, 0, 0.65), WARM, 53, cutoff=4, always=True)
        city.light(car.at(-2, 0, 0.54), (1, 0.03, 0.01), 15, cutoff=2, always=True)


def build_network(city):
    """Calhas do campus. Na superfície, o jogo sobrepõe as rotas ao asfalto."""
    m = city.m
    for a, b, _, path in L.LINKS:
        if a not in CORE_IDS or b not in CORE_IDS:
            continue
        city.add(
            mk_ribbon("trench", resample(path, 1.0), 0.7, lift=0.06),
            (0, 0, 0),
            mat=m.trench,
        )
    for sid, c, _, _, node in L.SURFACE:
        n, cc = V(node), V(c)
        q = n + (cc - n).normalized() * 3.4
        if city.free(q.x, q.y, 0.6, 0.2):
            city.box(
                q.x,
                q.y,
                0.0,
                1.0,
                0.7,
                1.3,
                m.metal,
                sid,
                math.atan2(cc.y - n.y, cc.x - n.x),
            )
            city.claim(q.x, q.y, 0.8)
    # Derivações do eixo do campus até cada instalação
    for cid, c, node in L.CORE:
        y1 = c[1] + (5.0 if c[1] < L.SPINE_Y else -5.0)
        city.add(
            mk_ribbon(
                "tray", resample([V(node), V((node[0], y1))], 1.0), 0.6, lift=0.06
            ),
            (0, 0, 0),
            mat=m.trench,
        )


def pipe_rack(city, points, did):
    """Rack de tubos sobre pilares: vapor e água de processo entre as usinas."""
    m = city.m
    pts = resample(points, 5.0)
    for p in pts:
        if city.free(p.x, p.y, 0.4, 0.2):
            city.cylinder(p.x, p.y, 0, 0.22, 3.6, m.metal_dark, did, city.cyl8)
    mats = (m.rust, m.metal, m.copper)
    for k, off in enumerate((-0.55, 0.0, 0.55)):
        line = resample(L.offset_line(points, off), 2.0)
        for a, b in pairwise(line):
            city.rod(
                Vector((a.x, a.y, 3.75)), Vector((b.x, b.y, 3.75)), 0.24, mats[k], did
            )


def power_line(city, points, spacing=14.0, h=10.0):
    """Linha de transmissão: torres de treliça e dois cabos."""
    m = city.m
    towers = []
    for p in resample(points, spacing):
        if city.free(p.x, p.y, 1.0, 0.4, False):
            seg = towers[-1][0] if towers and towers[-1] else None
            d = (p - seg).normalized() if seg is not None else Vector((1, 0, 0))
            rz = math.atan2(d.y, d.x)
            city.add(
                city.pyramid,
                (p.x, p.y, 0),
                (1.9, 1.9, h),
                m.metal,
                None,
                (0, 0, rz + math.pi / 4),
            )
            city.box(p.x, p.y, h - 1.0, 0.3, 4.0, 0.3, m.metal, None, rz)
            city.claim(p.x, p.y, 1.1)
            towers.append((p, rz))
        else:
            towers.append(None)
    for here, there in pairwise(towers):
        if here and there:
            perp = Vector((-math.sin(here[1]), math.cos(here[1]), 0.0))
            up = Vector((0.0, 0.0, h - 0.8))
            for o in (-1.7, 1.7):
                city.rod(
                    here[0] + perp * o + up, there[0] + perp * o + up, 0.05, m.wire
                )


# ------------------------------------------------------------------ marcos dos setores
def lattice_mast(city, x, y, z0, h, w0, w1, did, step=2.8):
    """Torre de treliça quadrada que afina para cima."""
    m = city.m
    levels = max(2, round(h / step))
    corners = ((-1, -1), (1, -1), (1, 1), (-1, 1))

    def corner(k, i):
        t = k / levels
        hw = (w0 + (w1 - w0) * t) / 2
        sx, sy = corners[i]
        return Vector((x + sx * hw, y + sy * hw, z0 + h * t))

    for i in range(4):
        city.rod(corner(0, i), corner(levels, i), 0.13, m.metal, did)
    for k in range(1, levels + 1):
        for i in range(4):
            j = (i + 1) % 4
            city.rod(corner(k, i), corner(k, j), 0.06, m.metal, did)
            if k % 2:
                city.rod(corner(k - 1, i), corner(k, j), 0.05, m.metal, did)
            else:
                city.rod(corner(k - 1, j), corner(k, i), 0.05, m.metal, did)
    return Vector((x, y, z0 + h))


def dish(city, p, r, yaw, tilt, did):
    """Antena parabólica: calota rasa apontada por (yaw, tilt) em graus."""
    city.add(
        city.hemi,
        p,
        (2 * r, 2 * r, 0.7 * r),
        city.m.metal,
        did,
        (math.radians(tilt), 0, math.radians(yaw)),
    )


def sawtooth(city, f, du, dv, wu, wv, h, teeth, mat, did):
    """Galpão de telhado em serra; os dentes avançam ao longo de u."""
    m = city.m
    city.fbox(f, du, dv, 0, wu, wv, h, mat, did)
    tw = wu / teeth
    for k in range(teeth):
        cu = du - wu / 2 + (k + 0.5) * tw
        city.fadd(f, city.wedge, cu, dv, h, (tw, wv, 1.5), m.shed, did)
        city.fbox(
            f,
            cu + tw / 2 + 0.03,
            dv,
            h + 0.15,
            0.06,
            wv * 0.92,
            1.15,
            m.skylight,
            did,
        )


def chimney(city, x, y, r, h, did, signal=None):
    m = city.m
    city.cylinder(x, y, 0, r, h, m.concrete, did)
    for z in (h * 0.68, h - 1.2):
        city.cylinder(x, y, z, r * 1.08, 0.5, m.rust, did)
    city.beacon(x, y, h + 0.35, did, signal)


def crane_f(city, f, du, dv, did, h=13.0, reach=18.0):
    """Guindaste de cais no referencial do setor: a lança avança para -u."""
    m = city.m
    for lu in (-1.6, 2.6):
        for lv in (-2.2, 2.2):
            city.fbox(f, du + lu, dv + lv, 0, 0.6, 0.6, h, m.crane, did)
    city.fbox(f, du + 0.5, dv, h, 1.0, 5.6, 1.0, m.crane, did)
    city.fbox(
        f, du + 0.5 - reach / 2 + 3, dv, h + 1.0, reach + 6, 1.4, 1.0, m.crane, did
    )
    city.fbox(f, du + 1.6, dv, h + 2.0, 2.4, 2.0, 1.6, m.facade, did)
    city.fbox(f, du + 5.2, dv, h + 1.6, 2.2, 2.4, 1.6, m.concrete_dark, did)
    tip = f.at(du + 0.5 - reach + 0.6, dv)
    city.box(tip.x, tip.y, h + 0.6, 0.8, 0.8, 0.4, m.lamp_sodium, did, f.rz)
    city.light((tip.x, tip.y, h - 0.5), SODIUM, 800, did, cutoff=24)
    city.beacon(tip.x, tip.y, h + 2.3, did)
    p = f.at(du + 0.5, dv)
    city.claim(p.x, p.y, 3.6)


def pilot_sign(city, f, text, du, dv, z, size, did):
    """Letreiro pintado no lado sul da instalação, incluído no passe de ID."""
    lettering = bpy.data.curves.new(text, "FONT")
    lettering.body = text
    lettering.align_x = "CENTER"
    lettering.size = size
    source = bpy.data.objects.new(text, lettering)
    city.scene.collection.objects.link(source)
    mesh = bpy.data.meshes.new_from_object(source)
    mesh.materials.append(city.m.pilot.paint)
    bpy.data.objects.remove(source, do_unlink=True)
    bpy.data.curves.remove(lettering)
    city.add(mesh, f.at(du, dv, z), mat=city.m.pilot.paint, did=did, rot=(math.pi / 2, 0, f.rz))


def quay_crane(city, f, du, dv, did, parked=False):
    """Pórtico de transbordo com lança, contrapeso e zona livre para as cargas."""
    p = city.m.pilot
    frame = Frame(f.at(du, dv), f.u)
    for side in (-1, 1):
        for leg in (-1, 1):
            city.fbox(frame, leg * 2.05, side * 2.6, 0.15, 1.35, 1.4, 0.65, p.steel, did)
            city.beam(frame.at(leg * 2.05, side * 2.6, 0.55), frame.at(leg * 1.25, side * 2.1, 10), 0.65, 0.58, p.ochre, did)
        city.beam(frame.at(-2, side * 2.6, 3.8), frame.at(2, side * 2.6, 3.8), 0.38, 0.48, p.steel, did)
    city.fbox(frame, 0, 0, 9.8, 4.0, 5.2, 0.85, p.ochre, did)
    city.fbox(frame, 2.3, 0, 10.65, 4.0, 2.8, 1.6, p.steel, did)
    city.fbox(frame, -0.75, -2.2, 10.65, 1.8, 1.45, 1.75, p.green, did)
    city.fbox(frame, -0.75, -2.95, 11.25, 1.42, 0.11, 0.78, p.glass, did)
    tip = frame.at(-5.7, 0, 22.8) if parked else frame.at(-15.8, 0, 14.5)
    base = frame.at(0.5, 0, 12.4)
    peak = frame.at(1.15, 0, 19.4)
    city.beam(base, peak, 0.52, 0.62, p.steel, did)
    for side in (-1, 1):
        off = f.v * side * 0.68
        city.beam(base + off, tip + off, 0.36, 0.43, p.ochre, did)
        for i in range(4):
            a, b = base.lerp(tip, i / 4), base.lerp(tip, (i + 1) / 4)
            city.rod(a + off, b - off, 0.11, p.steel, did)
        city.rod(peak, tip + off, 0.10, p.steel, did)
    if not parked:
        city.rod(tip, Vector((tip.x, tip.y, 5.4)), 0.11, city.m.wire, did)
        city.fbox(frame, -15.8, 0, 5.2, 1.8, 0.8, 0.42, p.ochre, did)
        city.light(frame.at(-3, -1.8, 9), WARM, 630, did, cutoff=18, radius=0.65, shadow=True)


def ventilation_module(city, f, u, v, z, did):
    """Caixa de exaustão modular com aletas e proteção contra chuva."""
    mat = city.m.pilot
    city.fbox(f, u, v, z, 1.72, 1.25, 0.94, mat.green, did)
    city.fbox(f, u, v - 0.65, z + 0.18, 1.32, 0.09, 0.57, mat.steel, did)
    for dz in (0.24, 0.44, 0.64):
        city.fbox(f, u, v - 0.72, z + dz, 1.32, 0.16, 0.055, mat.concrete, did)
    city.fbox(f, u, v, z + 0.94, 1.92, 1.45, 0.14, mat.steel, did)


def service_gallery(city, f, did):
    """Parte externa da manutenção do Nó, abaixo das linhas de comutação."""
    mat = city.m.pilot
    city.fbox(f, 0.0, -2.82, 3.4, 4.95, 1.85, 0.23, mat.steel, did)
    for u in (-2.25, 0.0, 2.25):
        city.fbox(f, u, -3.66, 3.63, 0.16, 0.19, 0.92, mat.ochre, did)
        city.beam(f.at(u, -2.15, 2.55), f.at(u, -3.54, 3.42), 0.15, 0.16, mat.steel, did)
    city.fbox(f, 0, -3.66, 4.49, 4.67, 0.16, 0.16, mat.ochre, did)
    for u in (-1.85, -1.30):
        city.rod(f.at(u, -3.74, 0.5), f.at(u, -3.74, 3.66), 0.075, mat.steel, did)
    for z in (0.78, 1.17, 1.56, 1.95, 2.34, 2.73, 3.12):
        city.beam(f.at(-1.85, -3.74, z), f.at(-1.30, -3.74, z), 0.11, 0.08, mat.ochre, did)


def quay_service_marks(city, f, did):
    """Sinalização de cargas no piso e um trecho de cais em reparo."""
    mat = city.m.pilot
    # A faixa segue o trilho e termina onde começa a zona de reparo.
    for v in (-12.4, -9.7, -7.0, -4.3, -1.6, 1.1, 3.8):
        city.fbox(f, -10.8, v, 0.135, 0.21, 1.62, 0.022, mat.paint, did)
    city.fbox(f, -13.9, 10.8, 0.14, 2.55, 3.1, 0.20, mat.concrete, did)
    for u in (-14.95, -12.76):
        city.fbox(f, u, 9.65, 0.14, 0.24, 0.29, 0.84, mat.steel, did)
    city.fbox(f, -13.86, 9.65, 0.69, 2.51, 0.18, 0.28, mat.ochre, did)
    for u in (-14.58, -13.72, -12.90):
        city.fbox(f, u, 9.54, 0.72, 0.43, 0.035, 0.21, mat.steel, did)
    # A oficina mantém os sobressalentes perto do portão, fora da via de carga.
    for u, v in ((-7.9, 3.4), (-7.9, 5.0), (-6.25, 5.0)):
        city.fbox(f, u, v, 0.14, 1.48, 1.40, 0.15, mat.steel, did)
        city.fbox(f, u, v, 0.29, 1.29, 1.18, 0.91, mat.green, did)
        city.fbox(f, u, v, 1.21, 1.35, 1.24, 0.13, mat.steel, did)


def place_loading_canopy(city, f, did):
    """Cobertura lateral do galpão, entre sua fachada e o trilho do guindaste."""
    mat = city.m.pilot
    dock_edge = -11.38
    gutter_edge = -11.58
    warehouse_face = -9.53
    for v in (-12.4, -8.6, -4.8):
        city.fbox(f, dock_edge, v, 0.14, 0.67, 0.67, 0.52, mat.concrete, did).name = "Sapata do pórtico"
        city.fbox(f, dock_edge, v, 0.66, 0.24, 0.28, 2.73, mat.ochre, did).name = "Pilar do pórtico"
        city.beam(f.at(dock_edge, v, 3.39), f.at(warehouse_face, v, 4.09), 0.20, 0.23, mat.steel, did).name = "Travessa inclinada"
        city.beam(f.at(dock_edge, v, 2.70), f.at(-10.98, v, 3.66), 0.13, 0.15, mat.steel, did).name = "Mão francesa"

    for u, z in ((dock_edge, 3.44), (warehouse_face, 4.13)):
        city.beam(f.at(u, -13.05, z), f.at(u, -4.18, z), 0.21, 0.17, mat.steel, did).name = "Viga longitudinal"
    for v in (-11.56, -8.62, -5.68):
        city.beam(f.at(gutter_edge, v, 3.57), f.at(-9.46, v, 4.30), 2.91, 0.09, mat.green, did).name = "Painel de cobertura"
    city.beam(f.at(gutter_edge, -13.06, 3.55), f.at(gutter_edge, -4.18, 3.55), 0.18, 0.19, mat.ochre, did).name = "Calha do cais"
    city.rod(f.at(gutter_edge, -12.57, 3.47), f.at(gutter_edge, -12.57, 0.19), 0.068, mat.steel, did).name = "Tubo de drenagem"
    city.fbox(f, -10.48, -8.52, 0.14, 1.65, 8.41, 0.27, mat.concrete, did).name = "Faixa de inspeção coberta"
    for v in (-11.35, -8.50, -5.66):
        city.fbox(f, -10.75, v, 3.55, 0.79, 0.27, 0.09, mat.glass, did).name = "Luminária de bancada"


def place_switchgear(city, arm, did):
    """Módulo externo de seccionamento ligado ao abrigo do ramal sul."""
    p = city.m.pilot
    city.fbox(arm, 10.73, 2.56, 0.13, 3.35, 1.95, 0.52, p.concrete, did).name = "Base do seccionador"
    city.fbox(arm, 10.73, 2.53, 0.65, 2.94, 1.30, 1.27, p.green, did).name = "Armário de seccionamento"
    city.fbox(arm, 10.73, 2.53, 1.92, 3.15, 1.50, 0.16, p.steel, did).name = "Tampa do armário"
    for u in (9.88, 10.73, 11.58):
        city.fbox(arm, u, 3.21, 0.84, 0.70, 0.095, 0.88, p.steel, did).name = "Porta de serviço"
        insulator = arm.at(u, 2.50, 0)
        city.cylinder(insulator.x, insulator.y, 2.08, 0.15, 0.83, p.steel, did, city.cyl8).name = "Haste do isolador"
        for z in (2.17, 2.35, 2.53, 2.71):
            city.cylinder(insulator.x, insulator.y, z, 0.23, 0.083, p.concrete, did, city.cyl8).name = "Aleta do isolador"
        city.rod(arm.at(u, 2.50, 2.95), arm.at(u, 1.88, 3.75), 0.09, p.copper, did).name = "Derivação de cobre"
        city.rod(arm.at(u, 1.88, 3.75), arm.at(u, 1.61, 3.20), 0.09, p.copper, did).name = "Entrada da derivação"
    for u in (9.24, 12.22):
        city.fbox(arm, u, 3.41, 0.64, 0.19, 0.22, 0.92, p.ochre, did).name = "Montante de proteção"
    city.fbox(arm, 10.73, 3.41, 1.39, 3.17, 0.13, 0.16, p.ochre, did).name = "Barra de proteção"


def dock_cargo_hall(city, f, did):
    """Galpão antigo de tijolo, ampliado com três claraboias em serra."""
    p = city.m.pilot
    u, v, eave = -5.55, -8.0, 5.18
    city.fbox(f, u, v, 0.13, 8.0, 11.8, 0.54, p.formwork, did)
    city.fbox(f, u, v, 0.67, 8.0, 11.8, eave - 0.67, p.brick, did)
    city.fbox(f, u, -13.92, 3.13, 8.2, 0.32, 0.42, p.formwork, did)
    for x in (-9.08, -6.71, -4.35, -1.98):
        city.fbox(f, x, -13.98, 0.67, 0.42, 0.55, 4.35, p.formwork, did)
    for x in (-7.90, -5.53, -3.16):
        city.fbox(f, x, -14.01, 0.22, 1.76, 0.26, 2.92, p.iron, did)
        city.fbox(f, x, -14.06, 3.88, 1.62, 0.17, 0.52, p.glass, did)

    for bay in (-12.04, -8.0, -3.96):
        city.fadd(f, city.wedge, u, bay, eave, (4.04, 8.48, 2.42), p.iron, did, -math.pi / 2)
        high = bay - 2.02
        city.fbox(f, u, high - 0.065, eave + 0.62, 7.64, 0.17, 1.29, p.skylight, did)
        for x in (-9.32, -7.46, -5.55, -3.64, -1.78):
            city.fbox(f, x, high - 0.17, eave + 0.18, 0.15, 0.20, 2.14, p.formwork, did)
        city.fbox(f, u, high, eave + 2.39, 8.58, 0.29, 0.16, p.zinc, did)
        for x in (-8.75, -6.65, -4.45, -2.35):
            city.beam(f.at(x, high + 0.13, eave + 2.36), f.at(x, bay + 1.90, eave + 0.12), 0.13, 0.12, p.zinc, did)

    # Dutos de exaustão na empena, ligados à casa de máquinas do galpão.
    for dv, height in ((-10.6, 7.1), (-7.9, 8.2)):
        foot = f.at(-1.37, dv)
        city.cylinder(foot.x, foot.y, 0.17, 0.33, height - 0.17, p.zinc, did, city.cyl8)
        city.cylinder(foot.x, foot.y, height, 0.54, 0.28, p.iron, did, city.cyl8)
        city.rod(f.at(-1.37, dv, 4.7), f.at(-2.24, dv, 4.7), 0.28, p.zinc, did)
        city.fbox(f, -1.39, dv, 2.44, 0.94, 0.22, 0.22, p.iron, did)
    city.fbox(f, u, -14.37, 3.49, 8.05, 1.12, 0.22, p.iron, did)
    pilot_sign(city, f, "CARGA", u, -14.01, 4.66, 0.65, did)
    for x in (-7.90, -3.16):
        city.fbox(f, x, -14.33, 3.34, 0.82, 0.34, 0.14, p.glass, did)
        city.light(f.at(x, -14.58, 3.19), WARM, 410, did, cutoff=7.6, radius=0.38, shadow=True)


def alpha_radio_hall(city, f, did):
    """Casa de rádio reaproveitada, com galeria de manutenção e conduítes externos."""
    p = city.m.pilot
    city.fbox(f, 6.5, 1.35, 0.13, 13.2, 10.9, 0.68, p.formwork if city.polish else p.concrete, did)
    city.fbox(f, 5.7, 2, 0.81, 11.6, 9.0, 5.4, p.brick, did)
    city.fbox(f, 5.7, 2, 6.21, 12, 9.4, 0.5, p.concrete, did)
    # Cobertura de chapa com lanternim sobre a sala de transmissão.
    roof = p.zinc if city.polish else p.steel
    gable_roof(city, f, 5.7, 2, 6.71, True, 12, 9.5, 2.05, roof, did)
    city.fbox(f, 5.15, 1.8, 8.25, 7.7, 2.55, 1.35, p.green, did)
    city.fbox(f, 5.15, 0.48, 8.62, 7.0, 0.14, 0.57, p.glass, did)
    city.fbox(f, 5.15, 1.8, 9.6, 8.05, 2.85, 0.25, p.steel, did)
    # A marquise antiga protege a galeria de vidro e a porta de manutenção.
    city.fbox(f, 5.1, -2.61, 3.1, 9.2, 0.23, 1.48, p.steel, did)
    for u in (1.5, 3.9, 6.3, 8.7):
        city.fbox(f, u, -2.75, 3.32, 2.27, 0.11, 1.01, p.glass, did)
    city.fbox(f, 5.1, -3.08, 4.52, 10.1, 1.35, 0.24, p.steel, did)
    city.fbox(f, 2.4, -2.62, 0.8, 2.75, 0.24, 2.16, p.green, did)
    city.fbox(f, 6, -2.65, 5.05, 5.8, 0.20, 0.83, p.steel, did)
    pilot_sign(city, f, "ALPHA", 6, -2.77, 5.18, 0.75, did)
    for u in (9.8, 10.6, 11.4):
        points = (f.at(u, -2.84, 1.15), f.at(u, -2.84, 5.35),
                  f.at(u + 0.32, -2.84, 6.0), f.at(u + 0.32, 2.9, 8.7))
        for a, b in pairwise(points):
            city.rod(a, b, 0.16, p.copper, did)
    # Gerador de contingência e cabo provisório para a estação que ainda responde.
    city.fbox(f, 9.7, -4.25, 0.18, 3.25, 1.65, 1.75, p.ochre, did)
    city.fbox(f, 9.7, -5.1, 0.62, 1.85, 0.12, 0.83, p.steel, did)
    cable = (f.at(8.1, -4.2, 0.4), f.at(7.0, -4.2, 0.24), f.at(5.8, -3.4, 0.24), f.at(5.8, -2.68, 0.84))
    for a, b in pairwise(cable):
        city.rod(a, b, 0.12, city.m.wire, did)
    city.light(f.at(2.4, -3.2, 2.95), WARM, 210, did, cutoff=7, always=True, shadow=True)
    city.light(f.at(6.4, -3.75, 4.35), FLUOR, 560, did, cutoff=10, radius=0.75, shadow=True)
    if city.polish:
        ventilation_module(city, f, 7.65, 2.0, 9.85, did)
        for u in (0.7, 2.7, 4.7, 6.7, 8.7, 10.7):
            city.beam(f.at(u, 0.38, 8.14), f.at(u, -2.70, 6.81), 0.13, 0.11, p.iron, did)
            city.beam(f.at(u, 3.62, 8.14), f.at(u, 6.70, 6.81), 0.13, 0.11, p.iron, did)
        # Antena direcional de curto alcance no lanternim, ligada ao rádio.
        city.fbox(f, 2.65, 1.82, 9.86, 0.77, 0.73, 0.24, p.iron, did)
        city.rod(f.at(2.65, 1.82, 10.03), f.at(2.65, 1.82, 12.54), 0.115, p.iron, did)
        city.rod(f.at(0.70, 1.82, 12.43), f.at(4.62, 1.82, 12.43), 0.10, p.zinc, did)
        for u, spread in ((0.85, 0.92), (1.75, 1.07), (2.80, 1.32), (4.46, 1.56)):
            city.rod(f.at(u, 1.82 - spread, 12.43), f.at(u, 1.82 + spread, 12.43), 0.071, p.iron, did)
        # Iluminação de tarefa sob a cobertura, com carcaça opaca.
        city.fbox(f, 6.4, -3.4, 4.37, 1.12, 0.34, 0.14, p.ochre, did)
        city.fbox(f, 6.4, -3.4, 4.34, 0.84, 0.25, 0.035, p.glass, did)


def lm_terminal_alpha(city, f, did, rng):
    """Terminal Alpha: estação de comunicação das Docas, no cais leste da bacia.

    Mastro de transmissão com parabólicas, mastros de antenas e abrigos de
    rádio; o terminal de cargas, os guindastes, o navio atracado e o pátio dos
    portões D-01 a D-06 na saída para a cidade. Referencial: u para leste
    (a bacia fica em -u), v para o norte.
    """
    m = city.m
    p = m.pilot
    city.fbox(f, -1.0, -0.5, 0.0, 34.0, 29.0, 0.12, p.tarmac if city.polish else p.asphalt, did)
    city.fbox(f, -16.35, -0.5, 0.09, 2.7, 29, 0.26, p.formwork if city.polish else p.concrete, did)
    for dv in (-13.5, -7, 0, 6.5, 12):
        bollard = f.at(-17.4, dv)
        city.cylinder(bollard.x, bollard.y, 0.33, 0.35, 0.47, p.steel, did, city.cyl8)
        city.cylinder(bollard.x, bollard.y, 0.73, 0.44, 0.19, p.ochre, did, city.cyl8)
    # Navio atracado na bacia
    hull = [(-2.4, -13.2), (2.4, -13.2), (3.3, -11.5), (3.3, 7.5), (2.2, 11.2), (0, 14.6), (-2.2, 11.2), (-3.3, 7.5), (-3.3, -11.5)]
    city.fadd(f, mk_walls("freighter_hull", hull, -1.35, 1.8), -25, -1, 0, (1, 1, 1), m.hull, did)
    city.fadd(f, mk_poly("freighter_deck", hull, 1.8), -25, -1, 0, (1, 1, 1), p.steel, did)
    city.fbox(f, -25.0, -11.5, 1.8, 5.2, 3.4, 3.55, p.concrete, did)
    city.fbox(f, -25.0, -11.5, 5.35, 5.7, 3.8, 0.95, p.glass, did)
    city.fbox(f, -25.0, -11.5, 6.3, 6.0, 4.0, 0.28, p.steel, did)
    city.fbox(f, -25.0, -12, 6.58, 1.7, 1.7, 1.45, p.steel, did)
    for du in (-27.6, -22.4):
        city.rod(f.at(du, -12.6, 1.9), f.at(-17.4, -13.5, 0.63), 0.085, m.wire, did)
    city.rod(f.at(-25, 12.6, 1.9), f.at(-17.4, 12, 0.63), 0.085, m.wire, did)
    for i in range(6):
        for j in (-1, 1):
            if rng.random() < 0.85:
                city.fbox(
                    f,
                    -25.0 + j * 1.3,
                    -6.0 + i * 3.0,
                    1.9,
                    2.4,
                    2.8,
                    rng.choice((2.4, 2.4, 4.8)),
                    rng.choice(m.containers),
                    did,
                )
    for u, v in ((-17, -13), (-17, 8), (-25, -13), (3, -11)):
        city.light(f.at(u, v, 4.4), SODIUM, 680, did, cutoff=12, always=True)
    bridge = f.at(-25.0, -13.5, 7.0)
    city.light(bridge, WARM, 650, did, cutoff=20)
    city.light(f.at(3, -6.4, 7), SODIUM, 1400, did, cutoff=14, always=True)
    city.light(f.at(-9, -7.8, 9), WARM, 1200, did, cutoff=15, always=True)
    # Guindastes de cais
    quay_crane(city, f, -14.5, -8, did, parked=True)
    quay_crane(city, f, -14.5, 4.5, did)
    # Mesmas áreas de segurança dos pórticos e da torre na planta de lotes.
    for dv in (-8.0, 4.5):
        foot = f.at(-14.0, dv)
        city.claim(foot.x, foot.y, 3.6)
    for u in (-16.55, -12.45):
        city.fbox(f, u, -1, 0.34, 0.16, 26.5, 0.08, p.steel, did)
    # As ocupações do cais ficam nos mesmos lotes em todos os estados da cena.
    if city.polish:
        dock_cargo_hall(city, f, did)
        city.fbox(f, 4.45, -9.08, 0.123, 8.5, 2.3, 0.023, p.asphalt, did)
        city.fbox(f, -3.0, 6.5, 0.125, 7.0, 3.3, 0.025, p.asphalt, did)
    else:
        city.fbox(f, -5.55, -8.0, 0.13, 8.0, 11.8, 4.3, p.brick, did)
        gable_roof(city, f, -5.55, -8.0, 4.43, False, 12.25, 8.45, 1.7, p.green, did)
        for u in (-7.95, -5.55, -3.15):
            city.fbox(f, u, -13.94, 0.14, 1.9, 0.27, 2.75, p.steel, did)
        city.fbox(f, -5.55, -14.4, 2.88, 7.65, 1.2, 0.2, p.ochre, did)
    alpha_radio_hall(city, f, did)
    # Estação de comunicação: o mastro é a voz das Docas na rede da cidade
    mp = f.at(12.8, 9.15)
    top = lattice_mast(city, mp.x, mp.y, 0.0, 26.0, 3.6, 0.7, did)
    dish(city, Vector((mp.x + 1.3, mp.y - 1.0, 15.0)), 2.7, 235, 64, did)
    dish(city, Vector((mp.x - 1.1, mp.y + 0.7, 21.5)), 1.65, 140, 72, did)
    city.cylinder(mp.x, mp.y, top.z, 0.08, 3.0, m.metal, did, city.cyl8)
    city.beacon(mp.x, mp.y, top.z + 3.2, did, signal=did)
    reserved = f.at(10.0, 3.0)
    city.claim(reserved.x, reserved.y, 3.0)
    for du, dv in ((15.4, -0.4), (15.4, 1.55), (15.4, 3.5)):
        city.fbox(f, du, dv, 0.13, 1.5, 1.5, 1.85, p.green, did)
        city.fbox(f, du, dv - 0.78, 1.43, 0.74, 0.16, 0.15, p.glass, did)
    for dz in (0, 0.45, 0.9):
        city.rod(f.at(13.2, 8.9, 13.6 + dz), f.at(10.8, 4.7, 7.35 + dz), 0.105, m.wire, did)
    # Pátio dos portões D-01 a D-06, na saída para a cidade
    gv = 12.0
    city.fbox(f, 1.0, gv, 4.0, 18.2, 3.1, 0.32, p.steel, did)
    for du in (-7.0, 9.0):
        for dv in (gv - 1.9, gv + 1.9):
            city.fbox(f, du, dv, 0, 0.56, 0.56, 4.0, p.concrete, did)
    for k in range(6):
        du = -6.0 + k * 2.6
        city.fbox(f, du, gv + 0.6, 0.12, 0.8, 1.2, 1.9, p.concrete, did)
        city.fbox(f, du + 1.24, gv - 2.15, 0.13, 1.82, 0.17, 0.025, p.paint, did)
        if k != 3:
            city.fbox(f, du + 1.25, gv - 0.4, 1.0, 1.7, 0.14, 0.14, p.ochre, did)
    city.fbox(f, 2.95, gv - 1.62, 3.38, 3.45, 0.26, 0.95, p.steel, did)
    pilot_sign(city, f, "D-04", 2.95, gv - 1.77, 3.58, 0.75, did)
    city.light(f.at(2.95, gv - 0.9, 3.65), WARM, 670, did, cutoff=10, radius=0.52, shadow=True)
    if city.polish:
        quay_service_marks(city, f, did)
    if city.service_additions:
        place_loading_canopy(city, f, did)
        city.light(f.at(-10.72, -8.5, 3.47), WARM, 370, did, cutoff=7.0, radius=0.42, shadow=True)
    # Contêineres no pátio
    for i in range(4):
        for s in range(rng.randint(1, 3)):
            city.fbox(
                f,
                13.0,
                -13.0 + i * 2.8,
                s * 2.5,
                6.0,
                2.4,
                2.5,
                rng.choice(m.containers),
                did,
            )
    for du, dv in ((-10.0, 11.0), (15.5, 10.0), (-16.0, -14.0)):
        lamp = f.at(du, dv)
        city.streetlamp(lamp.x, lamp.y, did)
    city.claim(f.c.x, f.c.y, 18.0)
    return Vector((mp.x, mp.y, top.z + 4.0))


def routing_switchhouse(city, arm, degrees, did):
    """Três volumes diferentes nos terminais dos barramentos da rotatória."""
    p = city.m.pilot
    city.fbox(arm, 10.65, 0, 0.12, 4.0, 4.05, 0.5, p.formwork, did)
    if degrees == 0:
        # Casa de ventilação: paredes altas de concreto e banco de aletas.
        city.fbox(arm, 10.7, 0, 0.62, 3.35, 3.25, 2.84, p.formwork, did)
        city.fbox(arm, 10.65, -1.69, 1.06, 2.58, 0.16, 1.95, p.iron, did)
        for z in (1.23, 1.57, 1.91, 2.25, 2.59, 2.93):
            city.fbox(arm, 10.65, -1.83, z, 2.57, 0.29, 0.13, p.zinc, did)
        city.fbox(arm, 10.7, 0, 3.46, 3.61, 3.53, 0.28, p.zinc, did)
        for y in (-0.76, 0.76):
            fan = arm.at(11.74, y)
            city.cylinder(fan.x, fan.y, 3.74, 0.61, 1.39, p.iron, did, city.cyl8)
            city.cylinder(fan.x, fan.y, 5.13, 0.73, 0.24, p.zinc, did, city.cyl8)
            city.cylinder(fan.x, fan.y, 5.37, 0.48, 0.09, p.steel, did, city.cyl8)
        return 3.78
    if degrees == 120:
        # Sala de relés: bloco escalonado, veneziana lateral e gabinete mais alto.
        city.fbox(arm, 10.68, 0, 0.62, 3.45, 3.22, 2.58, p.iron, did)
        city.fbox(arm, 11.03, 0.49, 3.2, 2.55, 2.15, 1.5, p.brick, did)
        city.fbox(arm, 11.03, 0.49, 4.7, 2.78, 2.39, 0.22, p.zinc, did)
        city.fbox(arm, 10.15, -1.65, 0.86, 1.76, 0.27, 2.12, p.green, did)
        city.fbox(arm, 11.82, -1.65, 1.91, 0.83, 0.28, 0.72, p.glass, did)
        ventilation_module(city, arm, 10.35, -0.91, 3.2, did)
        return 3.58

    # Abrigo do seccionador: duas águas de chapa e acesso destacado do armário.
    city.fbox(arm, 10.7, 0, 0.62, 3.28, 3.12, 2.60, p.green, did)
    city.fbox(arm, 10.7, 0, 3.22, 3.50, 3.34, 0.18, p.iron, did)
    gable_roof(city, arm, 10.7, 0, 3.4, True, 3.5, 3.57, 1.13, p.zinc, did)
    city.fbox(arm, 10.7, 0, 4.49, 3.61, 0.24, 0.16, p.iron, did)
    city.fbox(arm, 10.25, -1.60, 0.81, 1.65, 0.23, 2.15, p.iron, did)
    city.fbox(arm, 11.69, -1.60, 1.97, 0.59, 0.23, 0.62, p.glass, did)
    city.fbox(arm, 10.7, -1.91, 2.97, 3.01, 0.73, 0.19, p.iron, did)
    city.light(arm.at(10.25, -2.15, 2.92), WARM, 310, did, cutoff=6.8, radius=0.32, shadow=True)
    return 4.12


def lm_routing(city, f, did, rng):
    """Central de distribuição: três ramais entre as saídas da rotatória."""
    m = city.m
    p = m.pilot
    c = f.c
    road_mat = p.tarmac if city.polish else p.asphalt
    concrete = p.formwork if city.polish else p.concrete
    city.add(mk_annulus("roundabout", 4.6, 8.2, 0.11), (c.x, c.y, 0), mat=road_mat, did=did)
    city.cylinder(c.x, c.y, 0, 4.6, 0.4, concrete, did)
    city.flat_ring(c.x, c.y, 0.14, 6.6, 0.14, p.paint, did)
    for deg in (180, 60, 300):  # 180 = entrada, virada para o anel
        r = math.radians(deg)
        a = f.at(8.0 * math.cos(r), 8.0 * math.sin(r))
        b = f.at(15.0 * math.cos(r), 15.0 * math.sin(r))
        mid = (a + b) / 2
        ang = math.atan2(b.y - a.y, b.x - a.x)
        city.box(mid.x, mid.y, 0.055, 7.0, 3.6, 0.055, road_mat, did, ang)
        city.segments.append(((a.x, a.y), (b.x, b.y), 1.8))
        g = f.at(10.5 * math.cos(r), 10.5 * math.sin(r))
        side = Vector((-math.sin(ang), math.cos(ang), 0.0))
        booth = g + side * 3.2
        city.box(booth.x, booth.y, 0, 1.3, 1.95, 1.5, p.concrete, did, ang)
        city.box(booth.x, booth.y, 1.5, 1.35, 1.98, 0.75, p.glass, did, ang)
        city.box(booth.x, booth.y, 2.25, 1.6, 2.2, 0.2, p.steel, did, ang)
        arm = g + side * 1.98
        city.box(arm.x, arm.y, 0.1, 0.16, 0.16, 3.4, m.barrier, did, ang)
    # Núcleo de concreto original, anel de inspeção e coroa de relés em cobre.
    city.cylinder(c.x, c.y, 0.4, 2.45, 8.2, concrete, did, city.cyl8)
    city.cylinder(c.x, c.y, 8.6, 3.3, 0.67, p.steel, did, city.cyl8)
    city.cylinder(c.x, c.y, 9.27, 2.65, 2.3, p.glass, did, city.cyl8)
    city.cylinder(c.x, c.y, 11.57, 3.18, 0.55, p.steel, did, city.cyl8)
    relay = p.iron if city.polish else p.copper
    city.cylinder(c.x, c.y, 12.12, 1.78, 4.8, relay, did, city.cyl8)
    city.cylinder(c.x, c.y, 16.92, 2.05, 0.54, p.steel, did, city.cyl8)
    city.cylinder(c.x, c.y, 17.46, 0.16, 2.25, p.steel, did, city.cyl8)
    city.beacon(c.x, c.y, 19.75, did, signal=did)
    for k in range(8):
        a = k * math.tau / 8
        frame = Frame(c, Vector((math.cos(a), math.sin(a), 0)))
        city.fbox(frame, 2.51, 0, 9.2, 0.3, 0.32, 2.5, p.steel, did)
        city.fbox(frame, 2.31, 0, 0.45, 0.52, 0.75, 6.7, p.steel, did)
        city.fbox(frame, 1.7, 0, 12.3, 0.42, 0.42, 4.55, p.steel, did)
        if city.polish:
            city.fbox(frame, 1.80, 0.29, 12.56, 0.22, 0.23, 3.99, p.copper, did)
            if k % 2 == 0:
                city.fadd(frame, city.wedge, 3.07, 0, 0.46, (1.55, 1.02, 4.75), p.formwork, did, math.pi)
    if city.polish:
        city.cylinder(c.x, c.y, 12.18, 2.11, 0.30, p.zinc, did, city.cyl8)
        city.cylinder(c.x, c.y, 16.66, 2.03, 0.20, p.zinc, did, city.cyl8)
    front = Frame(c, Vector((1, 0, 0)))
    city.fbox(front, 0, -2.34, 1.0, 2.4, 0.95, 2.65, p.green, did)
    city.fbox(front, 0, -2.55, 4.2, 3.1, 0.5, 0.83, p.steel, did)
    pilot_sign(city, front, "N-02", 0, -2.82, 4.36, 0.65, did)
    if city.polish:
        service_gallery(city, front, did)
    for degrees in (0, 120, 240):
        angle = f.rz + math.radians(degrees)
        arm = Frame(c, Vector((math.cos(angle), math.sin(angle), 0)))
        # Travessia sobre o anel e subestação baixa do lado de fora.
        if city.polish:
            roof = routing_switchhouse(city, arm, degrees, did)
        else:
            city.fbox(arm, 10.65, 0, 0.12, 4.0, 4.05, 0.5, p.concrete, did)
            city.fbox(arm, 10.7, 0, 0.62, 3.25, 3.15, 2.2, p.green, did)
            city.fbox(arm, 10.7, 0, 2.82, 3.55, 3.48, 0.35, p.steel, did)
            city.fbox(arm, 10.45, -1.63, 1.96, 2.22, 0.16, 0.38, p.glass, did)
            roof = 3.2
        for side in (-1, 1):
            y = side * 0.86
            city.beam(arm.at(2.72, y, 8.65), arm.at(10.7, y, 7.4), 0.26, 0.44, p.steel, did)
            city.rod(arm.at(1.92, y, 13.55), arm.at(3.35, y, 9.0), 0.205, p.copper, did)
            city.rod(arm.at(3.35, y, 9.0), arm.at(10.7, y, 7.75), 0.24, p.copper, did)
            city.rod(arm.at(10.7, y, 7.75), arm.at(10.7, y, roof), 0.22, p.copper, did)
            city.beam(arm.at(9.4, y, roof - 0.25), arm.at(10.7, y, 7.55), 0.31, 0.32, p.steel, did)
            city.beam(arm.at(12.15, y, roof - 0.25), arm.at(10.7, y, 7.55), 0.31, 0.32, p.steel, did)
        if city.service_additions and degrees == 240:
            place_switchgear(city, arm, did)
        city.light(arm.at(8.7, 0, 7.05), WARM, 630, did, cutoff=12, radius=0.65, shadow=True)
    city.light(front.at(-3, -3.8, 10), SODIUM, 970, did, cutoff=15, always=True)
    city.ring(c.x, c.y, 13.8, 2.4, m.lantern, did)
    city.light(front.at(0, -3.5, 7.7), FLUOR, 840, did, cutoff=14, radius=0.8, shadow=True)
    city.claim(c.x, c.y, 14.0)
    return Vector((c.x, c.y, 20.3))


def lm_list_nest(city, f, did, rng):
    """Complexo logístico: pátio de contêineres em fileiras, pórtico rolante,
    armazéns em serra e esteiras até a torre de transferência."""
    m = city.m
    c = f.c
    for row in range(5):
        for col in range(3):
            du, dv = -7 + col * 7, -7.5 + row * 3.7
            for s in range(rng.randint(1, 4)):
                color = m.containers[(row + col * 2 + s) % len(m.containers)]
                city.fbox(f, du, dv, s * 2.6, 6.0, 2.4, 2.56, color, did)
                for end in (-2.9, 2.9):
                    city.fbox(f, du + end, dv, s * 2.6, 0.17, 2.46, 2.58, m.metal_dark, did)
    # Pórtico rolante sobre o pátio
    h = 13.0
    for lu in (-11.0, 11.0):
        for lv in (-1.2, 1.2):
            city.fbox(f, lu, lv, 0, 0.8, 0.8, h, m.crane, did)
    for side in (-1, 1):
        v = side * 1.2
        city.fbox(f, 0, v, h, 23, 0.45, 0.5, m.crane, did)
        city.fbox(f, 0, v, h + 2, 23, 0.45, 0.4, m.crane, did)
        for i in range(10):
            u = -11 + i * 2.2
            city.rod(f.at(u, v, h + 2 * (i % 2)), f.at(u + 2.2, v, h + 2 * (1 - i % 2)),
                     0.19, m.crane, did)
        for u in (-11, 11):
            city.fbox(f, u, v, 0, 1.25, 1.25, 3.6, m.enamel, did)
        city.fbox(f, side * 11, 0, 0, 0.34, 19, 0.17, m.metal, did)
    city.fbox(f, 3, 0, h + 2.4, 3.8, 3.5, 0.72, m.enamel, did)
    city.fbox(f, 3, -1.25, h - 1.5, 2, 0.3, 0.95, m.lantern, did)
    city.fbox(f, 3, 0, h - 1.6, 2.4, 2.2, 1.6, m.facade, did)
    for lu in (-6.0, 6.0):
        p = f.at(lu, -1.5)
        city.light((p.x, p.y, h - 1.0), SODIUM, 1000, did, cutoff=24)
    p = f.at(-11, 0)
    city.fbox(f, -11, 0, h + 2.4, 1.1, 3, 0.21, m.metal, did)
    city.beacon(p.x, p.y, h + 2.9, did, signal=did)
    # Armazéns e esteiras até a torre de transferência
    for dv in (-12.5, 12.5):
        sawtooth(city, f, 0.0, dv, 18.0, 6.0, 4.5, 4, m.facade_ind, did)
    city.fbox(f, 13.5, 0.0, 0, 2.6, 2.6, 8.0, m.metal, did)
    for dv in (-9.6, 9.6):
        a, b = f.at(12.4, dv * 0.12, 7.4), f.at(7.5, dv, 4.6)
        city.beam(a, b, 1.0, 0.35, m.shed, did)
        for t in (0.35, 0.7):
            q = a.lerp(b, t)
            city.box(q.x, q.y, 0, 0.3, 0.3, q.z, m.metal, did)
    city.light(f.at(0, -4, 12), SODIUM, 1080, did, cutoff=18, always=True)
    city.claim(c.x, c.y, 15.5)
    return Vector((c.x, c.y, h + 4))


def lm_iteration(city, f, did, rng):
    """Usina de ciclos: salão de turbinas, volantes, torres de resfriamento e
    a chaminé."""
    m = city.m
    c = f.c
    city.fbox(f, -1.5, 0.0, 0, 7.0, 18.0, 6.5, m.facade_ind, did)
    city.fbox(f, -1.5, 0.0, 6.5, 2.6, 16.0, 1.2, m.shed, did)
    city.fbox(f, -2.83, 0.0, 6.75, 0.06, 15.0, 0.7, m.skylight, did)
    for dv in (-5.6, 5.6):
        p = f.at(7.0, dv)
        city.add(city.cooling, (p.x, p.y, 0), (9.6, 9.6, 12.5), m.pilot.concrete, did)
        city.vents.append((V(p, 12.5), 1.0))
        city.cylinder(p.x, p.y, 10.4, 3.33, 0.4, m.core_metal, did)
        for z, radius, material in ((0.1, 4.8, m.metal), (8.1, 3.3, m.enamel),
                                    (9.3, 3.32, m.enamel), (12.5, 3.58, m.stone)):
            city.ring(p.x, p.y, z, radius, material, did)
        # Entradas de ar na base e guarda-corpo sobre a borda da torre.
        city.cylinder(p.x, p.y, 0, 4.78, 1.36, m.trench, did)
        city.ring(p.x, p.y, 1.36, 4.75, m.concrete, did)
        city.ring(p.x, p.y, 13.17, 3.56, m.metal, did)
        for i in range(24):
            angle = math.tau * i / 24
            radial = Vector((math.cos(angle), math.sin(angle), 0))
            city.rod(p + radial * 4.94, V(p + radial * 4.76, 1.41), 0.12, m.concrete, did)
            q = p + radial * 3.56
            city.cylinder(q.x, q.y, 12.5, 0.043, 0.67, m.metal, did, city.cyl8)
        city.light((p.x, p.y, 11.9), WARM, 420, did, cutoff=6)
    for dv in range(-8, 9, 4):
        city.fbox(f, -5.05, dv, 0, 0.55, 0.76, 6.75, m.pilot.ochre, did)
    city.fbox(f, -1.5, 0, 6.42, 7.6, 18.6, 0.27, m.enamel, did)
    for v in range(-8, 9, 2):
        city.fbox(f, -1.5, v, 6.69, 7.55, 0.1, 0.095, m.metal_dark, did)
        city.fbox(f, -1.5, v, 7.7, 2.72, 0.1, 0.1, m.metal_dark, did)
    # Volantes: as máquinas cíclicas que dão nome ao setor
    for dv in (-6.0, 0.0, 6.0):
        p = f.at(-7.6, dv)
        city.add(
            city.torus,
            (p.x, p.y, 2.6),
            (4.6, 4.6, 4.6),
            m.metal,
            did,
            (math.pi / 2, 0, f.rz - math.pi / 2),
        )
        city.fbox(f, -7.6, dv, 0, 1.4, 0.8, 1.2, m.metal, did)
        hub = f.at(-7.6, dv, 2.6)
        city.rod(hub, f.at(-4.9, dv, 2.6), 0.42, m.copper, did)
        for k in range(6):
            a = math.tau * k / 6
            rim = f.at(-7.6, dv + 2.3 * math.cos(a), 2.6 + 2.3 * math.sin(a))
            city.rod(hub, rim, 0.115, m.crane, did)
    for dv in (-3.2, 3.2):
        city.rod(f.at(2.0, dv, 3.0), f.at(3.4, dv * 1.55, 3.0), 0.4, m.rust, did)
    p = f.at(-1.0, -11.5)
    chimney(city, p.x, p.y, 0.9, 24.0, did, signal=did)
    p = f.at(-9.0, 0.0)
    city.light((p.x, p.y, 6.0), SODIUM, 2000, did, cutoff=28)
    city.light(f.at(-9, -4, 5), SODIUM, 750, did, cutoff=14, always=True)
    city.claim(c.x, c.y, 14.5)
    return Vector((c.x, c.y, 16.0))


def lm_functions(city, f, did, rng):
    """Repositório de Funções: oficinas modulares idênticas em grade, ponte
    rolante e um armazém vertical de peças reutilizáveis."""
    m = city.m
    c = f.c
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            if i == 0 and j == 0:
                continue
            du, dv = i * 7.0, j * 7.0
            city.fbox(f, du, dv, 0, 5.0, 5.0, 3.6, m.workshop, did)
            city.fbox(f, du + 1.2, dv - 1.2, 3.6, 1.6, 1.6, 0.9, m.metal, did)
            city.fbox(f, du, dv, 3.53, 5.3, 5.3, 0.25, m.patina, did)
            city.fbox(f, du - 2.64, dv, 2.76, 0.64, 4.8, 0.33, m.crane, did)
            p = f.at(du - 1.3, dv + 1.3)
            city.cylinder(p.x, p.y, 3.6, 0.35, 1.0, m.metal, did, city.cyl8)
    city.fbox(f, 0, 0, 0, 4.6, 4.6, 17.0, m.rack, did)
    for du in (-2.26, 2.26):
        for dv in (-2.26, 2.26):
            city.fbox(f, du, dv, 0, 0.55, 0.55, 17.5, m.crane, did)
    for z in (4, 9, 14, 17):
        city.fbox(f, 0, 0, z, 5.34, 5.34, 0.36, m.patina, did)
    city.fbox(f, 0, 0, 17.36, 4.6, 4.6, 0.79, m.lantern, did)
    city.fbox(f, 0, 0, 18.15, 5.6, 5.6, 0.34, m.slate, did)
    city.cylinder(c.x, c.y, 18.2, 0.1, 3.0, m.metal, did, city.cyl8)
    city.beacon(c.x, c.y, 21.4, did, signal=did)
    for du in (-3.5, 3.5):
        for dv in (-10.5, -3.5, 3.5, 10.5):
            city.fbox(f, du, dv, 0, 0.4, 0.4, 6.4, m.metal, did)
        city.beam(f.at(du, -10.5, 6.4), f.at(du, 10.5, 6.4), 0.5, 0.5, m.crane, did)
    city.beam(f.at(-3.5, -3.5, 6.9), f.at(3.5, -3.5, 6.9), 0.6, 0.5, m.crane, did)
    city.fbox(f, 0.0, -3.5, 6.2, 1.0, 1.0, 0.7, m.metal, did)
    p = f.at(-10.0, 0.0)
    city.light((p.x, p.y, 7.0), SODIUM, 1700, did, cutoff=26)
    city.claim(c.x, c.y, 11.2)
    return Vector((c.x, c.y, 23.0))


def lm_crypt(city, f, did, rng):
    """Cripta Hash: arquivo de registros sem janelas, atrás de muro e guaritas."""
    m = city.m
    c = f.c
    z = 0.0
    for w, h in ((15.0, 3.0), (11.0, 4.2), (7.5, 3.0)):
        city.fbox(f, 0, 0, z, w, w, h, m.stone, did)
        city.fbox(f, 0, 0, z + h - 0.4, w + 0.68, w + 0.68, 0.49, m.copper, did)
        for side in (-1, 1):
            for j in (-0.4, -0.21, 0, 0.21, 0.4):
                city.fbox(f, w * j, w * side / 2, z, 0.48, 0.55, h - 0.32, m.limestone, did)
                city.fbox(f, w * side / 2, w * j, z, 0.55, 0.48, h - 0.32, m.limestone, did)
        slits = int(w // 2.2)
        for k in range(slits):
            dv = -w / 2 + (k + 0.5) * w / slits
            city.fbox(
                f, -w / 2 - 0.03, dv, z + 0.5, 0.06, 0.16, h - 1.0, m.skylight, did
            )
        z += h
    city.fbox(f, -7.55, 0, 0.0, 0.4, 2.6, 2.6, m.metal, did)
    city.cylinder(c.x, c.y, z, 3.45, 1.3, m.night_glass, did, city.cyl8)
    city.add(city.hemi, (c.x, c.y, z + 1.3), (6.9, 6.9, 7.1), m.copper, did)
    city.ring(c.x, c.y, z + 1.3, 3.47, m.lantern, did)
    city.cylinder(c.x, c.y, z + 4.6, 0.55, 1.1, m.metal, did)
    city.beacon(c.x, c.y, z + 6, did, signal=did)
    half, t, wh, gate = 10.5, 0.6, 1.8, 4.0
    seg = half - gate / 2
    for s in (-1, 1):
        city.fbox(f, -half, s * (gate / 2 + seg / 2), 0, t, seg, wh, m.concrete, did)
        city.fbox(f, 0, s * half, 0, 2 * half, t, wh, m.concrete, did)
    city.fbox(f, half, 0, 0, t, 2 * half, wh, m.concrete, did)
    for su in (-1, 1):
        for sv in (-1, 1):
            city.fbox(f, su * half, sv * half, 0, 1.4, 1.4, 7.0, m.concrete, did)
            city.fbox(f, su * half, sv * half, 7.0, 2.2, 2.2, 1.5, m.facade, did)
            city.fbox(f, su * half, sv * half, 8.5, 2.6, 2.6, 0.25, m.metal, did)
            if su < 0:
                p = f.at(su * half + 1.0, sv * (half - 1.0))
                city.light((p.x, p.y, 8.0), SODIUM, 800, did, cutoff=18)
    p = f.at(-half, -half)
    city.beacon(p.x, p.y, 9.0, did, signal=did)
    city.claim(c.x, c.y, half + 2.0)
    return Vector((c.x, c.y, z + 3))


def lm_fortress(city, f, did, rng):
    """Fortaleza dos Objetos: fábrica murada que monta e mantém os guardas."""
    m = city.m
    c = f.c
    half, t, h, gate = 11.0, 1.4, 5.0, 4.0
    seg = half - gate / 2
    for s in (-1, 1):
        city.fbox(f, -half, s * (gate / 2 + seg / 2), 0, t, seg, h, m.concrete, did)
        city.fbox(f, 0, s * half, 0, 2 * half, t, h, m.concrete, did)
    city.fbox(f, half, 0, 0, t, 2 * half, h, m.concrete, did)
    for su in (-1, 1):
        for sv in (-1, 1):
            p = f.at(su * half, sv * half)
            city.cylinder(p.x, p.y, 0, 2.0, 8.0, m.concrete, did)
            for z, r, h, mat in (
                (0, 2.36, 2.2, m.metal_dark), (5.7, 2.22, 0.72, m.enamel),
                (7.6, 2.56, 0.72, m.metal), (8.32, 2.35, 1.25, m.night_glass),
                (9.57, 2.72, 0.52, m.metal_dark), (10.09, 1.67, 0.42, m.enamel)
            ):
                city.cylinder(p.x, p.y, z, r, h, mat, did, city.cyl8)
            city.ring(p.x, p.y, 8.68, 2.34, m.lantern, did)
    for side in (-1, 1):
        city.fbox(f, 0, side * half, 5, 22, 1.74, 0.45, m.metal, did)
        for du in range(-8, 9, 4):
            city.fbox(f, du, side * half, 0, 0.94, 2.1, 5.63, m.metal_dark, did)
    city.fbox(f, 0, half + 0.73, 1.25, 15, 0.11, 0.74, m.enamel, did)
    # Fundição em serra e a torre da prensa
    sawtooth(city, f, 4.5, 0.0, 9.0, 14.0, 6.0, 4, m.facade_ind, did)
    city.fbox(f, 1.5, 8.6, 0, 3.0, 3.0, 13.0, m.facade_tall, did)
    p = f.at(1.5, 8.6)
    city.cylinder(p.x, p.y, 13.0, 0.5, 3.5, m.rust, did, city.cyl8)
    city.beacon(p.x, p.y, 16.9, did, signal=did)
    # Pátio de montagem: guardas idênticos em fileiras
    for du in (-7.5, -4.5):
        for dv in (-6.0, -3.0, 0.0, 3.0, 6.0):
            city.fbox(f, du, dv, 0, 1.1, 1.1, 2.0, m.metal, did)
            city.fbox(f, du, dv, 2.0, 0.75, 0.75, 0.7, m.metal, did)
            city.fbox(f, du - 0.4, dv, 2.25, 0.06, 0.5, 0.14, m.lamp_fluor, did)
    p = f.at(-6.0, 0.0)
    city.light((p.x, p.y, 7.0), SODIUM, 1900, did, cutoff=24)
    city.claim(c.x, c.y, half + 2.8)
    return Vector((c.x, c.y, 18))


def lm_bunker(city, f, did, rng):
    """Bunker de Exceções: instalação enterrada, com rampa, porta blindada e
    respiros; só o mastro de emergência fica acima do aterro."""
    m = city.m
    c = f.c
    city.fadd(f, city.hemi, 3.0, 0.0, 0, (17.0, 13.0, 7.0), m.earth, did)
    for dv in (-7.5, 7.5):
        city.fadd(f, city.hemi, 4.0, dv, 0, (6.5, 6.5, 5.0), m.concrete, did)
        p = f.at(4, dv)
        city.ring(p.x, p.y, 1.2, 2.92, m.enamel, did, thick=True)
        city.cylinder(p.x, p.y, 2.3, 1.3, 0.37, m.metal, did)
    for du in (0, 3, 6):
        radius = 6.54 * math.sqrt(1 - ((du - 3) / 8.5) ** 2)
        points = [f.at(du, radius * math.cos(i * math.pi / 12),
                       0.54 * radius * math.sin(i * math.pi / 12)) for i in range(13)]
        for start, end in pairwise(points):
            city.rod(start, end, 0.23, m.pilot.concrete, did)
    # Rampa de acesso até a porta blindada
    city.fbox(f, -6.5, 0.0, 0.0, 8.0, 3.6, 0.09, m.road, did)
    for s in (-1, 1):
        city.fbox(f, -6.5, s * 2.1, 0.0, 8.0, 0.4, 1.3, m.concrete, did)
    city.fbox(f, -5.5, 0.0, 0.0, 0.6, 4.6, 3.2, m.concrete, did)
    city.fbox(f, -5.85, 0.0, 0.0, 0.2, 3.0, 2.6, m.metal, did)
    for v in (-1.7, 1.7):
        city.fbox(f, -6.02, v, 0, 0.6, 0.4, 2.96, m.metal_dark, did)
        city.fbox(f, -6.34, v, 1.58, 0.1, 0.28, 0.7, m.lantern, did)
    for z in (0.4, 0.86, 1.32, 1.78, 2.24):
        city.fbox(f, -5.99, 0, z, 0.12, 3.05, 0.09, m.metal_dark, did)
    city.fbox(f, -6.1, 0.0, 2.75, 0.82, 4.15, 0.32, m.crane, did)
    p = f.at(-8.5, 0.0)
    city.light((p.x, p.y, 3.0), SODIUM, 850, did, cutoff=14)
    # Respiros do aterro
    for du, dv in ((2.0, -2.5), (2.0, 2.5), (5.5, 0.0)):
        p = f.at(du, dv)
        city.cylinder(p.x, p.y, 2.6, 0.55, 2.4, m.metal, did, city.cyl8)
        city.cylinder(p.x, p.y, 5.0, 0.75, 0.25, m.metal, did, city.cyl8)
    # Mastro de emergência e abrigo de diagnóstico
    p = f.at(8.5, -7.5)
    city.cylinder(p.x, p.y, 0, 0.22, 13.0, m.metal, did, city.cyl8)
    dish(
        city, p + f.u * 0.5 + Vector((0, 0, 9.5)), 0.9, math.degrees(f.rz) + 90, 70, did
    )
    city.beacon(p.x, p.y, 13.3, did, signal=did)
    city.fbox(f, -2.0, 8.8, 0, 3.6, 3.0, 2.6, m.facade, did)
    city.light(f.at(4, 0, 6), SODIUM, 500, did, cutoff=10, always=True)
    city.claim(c.x, c.y, 11.0)
    return Vector((c.x, c.y, 14))


LANDMARKS = {
    "vila-variaveis": lm_terminal_alpha,
    "vale-condicoes": lm_routing,
    "ninho-listas": lm_list_nest,
    "montanha-loops": lm_iteration,
    "floresta-funcoes": lm_functions,
    "cripta-dicionarios": lm_crypt,
    "fortaleza-oop": lm_fortress,
    "bunker-excecoes": lm_bunker,
}


# ------------------------------------------------------------------ Core
def build_tower(city):
    """Torre de AURORA na ponta oeste do planalto: monólito escuro, nervuras e
    faixas de luz fria. O farol continua ativo durante todo o bloqueio."""
    m = city.m
    base = PLATEAU_H
    cx, cy = L.TOWER
    city.cylinder(cx, cy, base, 7.4, 0.5, m.concrete_dark, ORACLE)
    city.cylinder(cx, cy, base, 7.0, 3.0, m.core_metal, ORACLE)
    city.add(city.frustum, (cx, cy, base + 3.0), (9.4, 9.4, 11.0), m.core_metal, ORACLE)
    city.add(
        city.spire_top, (cx, cy, base + 14.0), (6.4, 6.4, 18.0), m.core_metal, ORACLE
    )
    # Colunata escalonada e cabine panorâmica do farol.
    for z, radius, h, material in (
        (0.56, 7.1, 0.22, m.lab_glass), (2.69, 7.4, 0.44, m.metal),
        (3.1, 5.6, 0.5, m.night_glass), (12.8, 3.7, 0.4, m.copper),
        (13.2, 3.55, 0.3, m.aurora), (23.8, 2.8, 0.65, m.metal),
        (24.45, 3.35, 0.52, m.core_metal), (24.97, 2.95, 2.2, m.aurora),
        (27.17, 3.25, 0.55, m.metal), (27.72, 2.45, 1.35, m.night_glass),
    ):
        city.cylinder(cx, cy, base + z, radius, h, material, ORACLE)
    for i in range(16):
        a = math.tau * i / 16
        nx, ny = math.cos(a), math.sin(a)
        city.box(cx + nx * 3, cy + ny * 3, base + 24.9, 0.24, 0.22, 2.3, m.core_metal, ORACLE, a)
        city.box(cx + nx * 6.9, cy + ny * 6.9, base + 0.7, 0.46, 0.7, 2, m.metal, ORACLE, a)
        if i % 2:
            continue
        def rim(r, z):
            return Vector((cx + nx * r, cy + ny * r, base + z))
        city.beam(rim(6.2, 3), rim(4.6, 11), 1.05, 1.4, m.metal, ORACLE)
        city.beam(rim(4.6, 11), rim(2.4, 23.9), 1.05, 1.4, m.metal, ORACLE)
        city.rod(rim(5.39, 11), rim(3.16, 23.9), 0.11, m.aurora, ORACLE)
        city.rod(rim(3, 25.5), rim(4.65, 25.5), 0.14, m.metal, ORACLE)
        city.rod(rim(2.32, 29), rim(0.4, 35.5), 0.18, m.metal, ORACLE)
    city.ring(cx, cy, base + 25.9, 4.65, m.aurora, ORACLE)
    city.ring(cx, cy, base + 25.5, 4.65, m.metal, ORACLE, thick=True)
    o = Vector((cx, cy, base))
    for k in range(8):
        a = 2 * math.pi * (k + 0.5) / 8
        d = Vector((math.cos(a), math.sin(a), 0.0))
        city.rod(
            o + d * 4.8 + Vector((0, 0, 3.0)),
            o + d * 3.1 + Vector((0, 0, 14.0)),
            0.35,
            m.core_metal,
            ORACLE,
        )
        if k % 2 == 0:
            city.rod(
                o + d * 3.3 + Vector((0, 0, 14.0)),
                o + d * 1.2 + Vector((0, 0, 31.0)),
                0.28,
                m.core_metal,
                ORACLE,
            )
    city.cylinder(cx, cy, base + 32.0, 0.22, 6.0, m.core_metal, ORACLE, city.cyl8)
    city.add(city.sphere, (cx, cy, base + 38.0), (1.4, 1.4, 1.4), m.aurora_core, ORACLE)
    city.light(
        (cx, cy - 3, base + 16.0),
        AURORA_WHITE,
        7000,
        ORACLE,
        cutoff=50,
        radius=2.0,
        always=True,
    )
    city.light(
        (cx, cy, base + 38.5),
        AURORA_WHITE,
        2600,
        ORACLE,
        cutoff=40,
        radius=0.8,
        always=True,
    )
    # Pátio de acesso da torre e os dois faróis de bloqueio na base
    for s in (-1, 1):
        x, y = cx + s * 6.0, cy - 7.5
        city.box(x, y, base, 0.9, 0.9, 3.4, m.metal_dark, ORACLE)
        city.beacon(x, y, base + 3.7, ORACLE, signal=ORACLE)
    city.claim(cx, cy, 9.0)
    return Vector((cx, cy, base + 41.0))


def build_core(city):
    m = city.m
    base = PLATEAU_H
    anchors = {ORACLE: build_tower(city)}
    for did, (x, y), _ in L.CORE:
        # Praças circulares nas estações de escuta e pátios técnicos abertos.
        half = L.CORE_FACILITY_R
        if did in ("camara-probabilidades", "sintetizador-linguagem", "nucleo-sintetico"):
            city.cylinder(x, y, base, half, 0.19, m.night_glass, did)
            city.flat_ring(x, y, base + 0.2, half - 0.4, 0.18, m.limestone, did)
        else:
            city.box(x, y, base, 2 * half, 2 * half, 0.18, m.concrete_dark, did)
            for side in (-1, 1):
                city.box(x + side * 6, y, base, 0.62, 12, 0.55, m.metal, did)
                city.box(x + side * 6, y, base + 0.55, 0.25, 9, 0.09, m.lab_glass, did)
        top = FACILITY_BUILDERS[did](city, x, y, base, did, -math.pi / 2)
        city.light((x, y - 6.0, base + 6.0), SODIUM, 1200, did, cutoff=16)
        city.light((x - 4.5, y - 3.5, base + 4.0), AURORA_WHITE, 465, did, cutoff=11, always=True)
        side = 1 if y > L.SPINE_Y else -1
        for offset in (-2, 2):
            city.box(x + offset, L.SPINE_Y + side * 4.4, base, 0.32, 4.8, 0.22, m.metal, did)
            city.box(x + offset, L.SPINE_Y + side * 2.7, base, 0.51, 0.54, 1, m.lab_glass, did)
        anchors[did] = Vector((x, y, base + top + 2.5))
        city.claim(x, y, L.CORE_FACILITY_R)
    # Salas de servidores no fundo do campus
    for x in (17.0, 44.0):
        city.box(x, 79.0, base, 9.0, 3.2, 2.6, m.facade_ind, None)
        for k in range(3):
            city.box(x - 3 + k * 3, 79.0, base + 2.6, 1.2, 1.2, 0.6, m.metal, None)
        city.claim(x, 79.0, 5.0)
    return anchors


def facility_axes(x, y, a):
    """Origem da instalação, direção da fachada principal e tangente."""
    out = Vector((math.cos(a), math.sin(a), 0.0))
    return Vector((x, y, 0.0)), out, Vector((-out.y, out.x, 0.0))


def fac_refinery(city, x, y, z, did, a):
    """Refinaria de Dados: complexo de processamento com colunas de destilação,
    esferas de armazenagem, rack de tubos e a tocha."""
    m = city.m
    o, out, tan = facility_axes(x, y, a)
    for dt, dr, h, r in (
        (-4.2, -1.6, 9.0, 0.8),
        (-2.4, 0.4, 12.0, 0.7),
        (-0.6, -1.4, 7.5, 0.9),
        (2.6, 1.0, 10.5, 0.75),
        (4.2, -0.8, 8.0, 0.65),
    ):
        p = o + tan * dt + out * dr
        city.cylinder(p.x, p.y, z, r, h, m.metal, did)
        city.cylinder(p.x, p.y, z + h, r * 0.6, 0.6, m.metal, did, city.cyl8)
        city.cylinder(p.x, p.y, z + h - 1.3, r * 1.03, 0.83, m.enamel, did)
        city.rod(p + V((0, -r), z + 0.35), p + V((0, -r), z + h), 0.13, m.copper, did)
        for zz in (h * 0.35, h * 0.7):
            city.cylinder(
                p.x, p.y, z + zz, r * 1.35, 0.12, m.metal_dark, did, city.cyl8
            )
    for dt in (-3.0, 0.0, 3.0):
        p = o + tan * dt + out * 4.2
        city.cylinder(p.x, p.y, z, 0.5, 1.0, m.metal, did, city.cyl8)
        city.add(city.sphere, (p.x, p.y, z + 2.1), (2.6, 2.6, 2.6), m.limestone, did)
        city.ring(p.x, p.y, z + 2.1, 1.3, m.copper, did, thick=True)
    lift = Vector((0, 0, z + 4.6))
    for k, off in enumerate((-0.25, 0.25)):
        city.rod(
            o + tan * -5.0 + out * (-2.8 + off) + lift,
            o + tan * 5.0 + out * (-2.8 + off) + lift,
            0.22,
            (m.rust, m.copper)[k],
            did,
        )
    for dt in (-5.0, -1.7, 1.7, 5.0):
        p = o + tan * dt + out * -2.8
        city.box(p.x, p.y, z, 0.3, 0.9, 4.5, m.metal_dark, did, a)
    p = o + tan * 5.8 + out * 2.0
    city.cylinder(p.x, p.y, z, 0.22, 15.0, m.metal, did, city.cyl8)
    city.beacon(p.x, p.y, z + 15.3, did, signal=did)
    return 15.0


def fac_neural(city, x, y, z, did, a):
    """Laboratório Neural: distrito de pesquisa com prédios de laboratório,
    cúpulas de instrumentos, condensadores e exaustão."""
    m = city.m
    o, out, tan = facility_axes(x, y, a)
    city.box(x, y, z, 6.0, 7.5, 3.4, m.facade_ind, did, a)
    p = o + out * 1.2 + tan * -3.0
    city.box(p.x, p.y, z, 3.2, 3.2, 6.4, m.facade, did, a)
    city.cylinder(p.x, p.y, z + 6.4, 0.35, 3.5, m.metal, did, city.cyl8)
    city.beacon(p.x, p.y, z + 10.2, did, signal=did)
    for dt in (-2.0, 2.4):
        q = o + out * -4.4 + tan * dt
        city.cylinder(q.x, q.y, z, 1.5, 1.2, m.concrete, did)
        city.add(city.hemi, (q.x, q.y, z + 1.2), (3.0, 3.0, 2.6), m.metal, did)
    # Incubadoras de vidro com anéis de instrumentação.
    for dx, dy, h in ((-2.2, 1.4, 5), (0.95, 1.4, 7.6), (1, -1.67, 3.5)):
        for dz, r, height, mat in (
            (0, 1.49, 0.56, m.metal), (0.56, 1.35, h, m.night_glass),
            (h, 1.46, 0.32, m.lab_glass), (h + 0.32, 1.55, 0.45, m.metal)
        ):
            city.cylinder(x + dx, y + dy, z + 3.4 + dz, r, height, mat, did)
        city.add(city.hemi, (x + dx, y + dy, z + 4.15 + h), (2.7, 2.7, 2.3), m.patina, did)
        for offset in (-0.6, 0.6):
            city.box(x + dx + offset, y + dy - 1.2, z + 4, 0.22, 0.15, h - 0.6, m.lab_glass, did)
    q = o + out * 2.4 + tan * 3.8
    city.box(q.x, q.y, z, 2.6, 4.0, 2.6, m.facade, did, a)
    return 13.0


def fac_visual(city, x, y, z, did, a):
    """Sala de controle: bloco baixo com a janela de painéis virada para a cidade."""
    m = city.m
    # Passadiço de observação sobre um pé estreito, como na torre do porto.
    city.box(x, y, z, 6.8, 5.7, 8.2, m.facade_tall, did)
    for dz, width, depth, height, material in (
        (5.5, 11.6, 7.6, 0.72, m.limestone), (6.22, 10.8, 7.2, 2.6, m.night_glass),
        (8.82, 11.7, 7.8, 0.6, m.patina), (9.42, 7.5, 4.8, 0.8, m.metal)
    ):
        city.box(x, y, z + dz, width, depth, height, material, did)
    for i in range(-3, 4):
        city.box(x + i * 1.5, y - 3.63, z + 6.53, 1.23, 0.15, 1.66, m.lab_glass, did)
    city.cylinder(x, y, z + 10, 0.42, 2.0, m.metal, did)
    city.box(x, y, z + 11.9, 8, 0.6, 0.65, m.enamel, did, 0.52)
    city.beacon(x, y, z + 12.9, did, signal=did)
    return 13.0


def fac_synthetic(city, x, y, z, did, a):
    """Núcleo Sintético: camadas empilhadas em volta de um eixo de serviço."""
    m = city.m
    city.cylinder(x, y, z, 2.6, 13, m.lab_glass, did)
    for k in range(6):
        zz = z + 0.35 + k * 2.08
        turn = a + k * 0.24
        w = 8.3 - abs(k - 2) * 0.75
        city.box(x, y, zz, w, w, 1.23, m.night_glass, did, turn)
        city.box(x, y, zz + 1.23, w + 0.14, w + 0.14, 0.32, m.limestone, did, turn)
    city.cylinder(x, y, z + 13, 2.9, 0.4, m.metal, did)
    city.beacon(x, y, z + 13.7, did, signal=did)
    return 13.8


def fac_probability(city, x, y, z, did, a):
    """Câmara de Probabilidades: cúpula fechada com passarela em volta."""
    m = city.m
    city.cylinder(x, y, z, 4.8, 2.5, m.facade_tall, did)
    city.cylinder(x, y, z + 2.5, 5, 0.5, m.copper, did)
    city.add(city.hemi, (x, y, z + 3), (9.4, 9.4, 9.4), m.patina, did)
    for dx in (-0.78, 0, 0.78):
        rot = (0, math.pi / 2, 0)
        city.ring(x + dx, y, z + 3, 4.72, m.lab_glass if dx == 0 else m.copper, did, rot=rot)
    city.cylinder(x, y, z + 7.6, 0.59, 0.72, m.metal, did)
    city.beacon(x, y, z + 8.6, did, signal=did)
    return 8.7


def fac_chrono(city, x, y, z, did, a):
    """Cronograma Temporal: torre do relógio, com mostrador nas quatro faces."""
    m = city.m
    city.box(x, y, z, 8, 6, 3, m.stone_f, did)
    city.box(x, y, z, 4.6, 4.6, 12, m.brick, did)
    for dz in (3, 7.25, 11.7):
        city.box(x, y, z + dz, 5.2, 5.2, 0.38, m.limestone, did)
    for k in range(4):
        b = k * math.pi / 2
        f = Frame(V((x, y)), V((math.cos(b), math.sin(b))))
        clock_face(city, f, 0, -2.32, z + 9.64, 1.78, did)
        city.fbox(f, 2.15, 2.15, z, 0.55, 0.55, 12.5, m.limestone, did)
    city.add(
        city.pyramid,
        (x, y, z + 12.0),
        (7.6, 7.6, 5.0),
        m.patina,
        did,
        (0, 0, a + math.pi / 4),
    )
    city.cylinder(x, y, z + 17, 0.13, 2.1, m.copper, did)
    city.beacon(x, y, z + 19.4, did, signal=did)
    return 19.6


def fac_language(city, x, y, z, did, a):
    """Sintetizador de Linguagem: estação de escuta com um conjunto de antenas."""
    m = city.m
    # Refletor parabólico côncavo com receptor sustentado por três hastes.
    city.cylinder(x, y, z, 3.6, 2, m.metal, did)
    city.cylinder(x, y, z + 2, 1.7, 3.5, m.enamel, did)
    origin = Vector((x, y, z + 5.2))
    axis = Vector((-0.54, -0.32, 0.78)).normalized()
    rot = axis.to_track_quat("Z", "Y")
    dish_mesh = mk_lathe("reflector", [(0.001, 0), (1.8, 0.25), (3.6, 1), (5.4, 2.25)])
    city.add(dish_mesh, origin, mat=m.limestone, did=did, rot=rot.to_euler())
    center = origin + axis * 2.25
    city.ring(*center, 5.4, m.patina, did, rot=rot.to_euler())
    focus = origin + axis * 6.2
    for i in range(3):
        angle = i * math.tau / 3
        edge = center + rot @ Vector((5.4 * math.cos(angle), 5.4 * math.sin(angle), 0))
        city.rod(edge, focus, 0.13, m.night_glass, did)
    city.add(city.sphere, focus, (0.67, 0.67, 0.67), m.metal, did)
    city.beacon(*(focus + axis * 0.44), did, signal=did)
    return 11.0


FACILITY_BUILDERS = {
    "refinaria-dados": fac_refinery,
    "sala-comando-visual": fac_visual,
    "laboratorio-neural": fac_neural,
    "nucleo-sintetico": fac_synthetic,
    "camara-probabilidades": fac_probability,
    "cronograma-temporal": fac_chrono,
    "sintetizador-linguagem": fac_language,
}


# ------------------------------------------------------------------ quarteirões
def blk_pad(city, f, bw, bd, did, mat=None, h=0.14, z=0.0):
    city.fbox(f, 0, 0, z, bw, bd, h, mat or city.m.sidewalk, did)


def gable_roof(city, f, du, dv, z, along_u, length, depth, h, mat, did):
    """Telhado de duas águas; a cumeeira corre ao longo de u ou de v."""
    city.fadd(
        f,
        city.gable,
        du,
        dv,
        z,
        (depth, length, h),
        mat,
        did,
        math.pi / 2 if along_u else 0.0,
    )
    # Cumeeira e emendas da chapa no mesmo referencial das duas águas.
    ridge = Frame(f.at(du, dv), f.u if along_u else f.v)
    city.fbox(ridge, 0, 0, z + h - 0.065, length, 0.19, 0.14, city.m.metal_dark, did)
    bays = max(2, round(length / 1.25))
    for i in range(1, bays):
        u = length * (i / bays - 0.5)
        for side in (-1, 1):
            city.rod(ridge.at(u, 0, z + h), ridge.at(u, side * depth / 2, z),
                     0.037, city.m.metal_dark, did)


def tree(city, p, did, rng, z=0.0):
    r = rng.uniform(1.05, 1.85)
    # A forma da copa depende do local, sem alterar a sequência dos quarteirões.
    shape = random.Random(round(127 * p.x + 355 * p.y))
    color = shape.choices(city.m.foliage, (6, 4, 3, 2))[0]
    r *= shape.uniform(0.79, 1.25)
    city.cylinder(p.x, p.y, z, 0.097, r * 2.1, city.m.sleeper, did, city.cyl8)
    for i in range(4):
        a = i * 2.4
        off = r * (shape.uniform(0.38, 0.68) if i else 0)
        size = r * shape.uniform(0.96, 1.53)
        city.add(city.crown, (
            p.x + math.cos(a) * off, p.y + math.sin(a) * off,
            z + r * (2.15 if i == 0 else 1.57)
        ), (size, size, size * shape.uniform(1, 1.47)), color, did, (0, 0, a + shape.random()))


def tenement(city, f, u, v, w, d, h, did):
    """Cornijas, lojas e janelas de sótão nos sobrados da frente."""
    m = city.m
    front = v - d / 2
    city.fbox(f, u, v, h - 0.18, w, d + 0.28, 0.22, m.limestone, did)
    city.fbox(f, u, front, 0.15, w - 0.3, 0.14, 1.35, m.night_glass, did)
    city.fbox(f, u - 0.24 * w, front - 0.08, 0.46, w * 0.29, 0.05, 0.77, m.lantern, did)
    awning = (m.enamel, m.patina, m.crane, m.slate)[int(h * w) % 4]
    city.fbox(f, u, front - 0.22, 1.52, w - 0.18, 0.65, 0.23, awning, did)
    if w > 3:
        city.fbox(f, u, v - d * 0.28, h, 1.05, 0.72, 1.05, m.stone, did)
        city.fbox(f, u, v - d * 0.28 - 0.38, h + 0.33, 0.6, 0.06, 0.54, m.night_glass, did)
        gable_roof(city, f, u, v - d * 0.28, h + 1, False, 0.95, 1.32, 0.48, m.slate, did)


def setbacks(city, f, w, d, base, h, did):
    """Arranha-céu escalonado com pilares de pedra e coroamento em cobre."""
    m = city.m
    for k, (scale, fraction) in enumerate(((1, 0.68), (0.78, 0.22), (0.53, 0.1))):
        height = (h - base) * fraction
        width, depth = w * scale, d * scale
        city.fbox(f, 0, 0, base, width, depth, height, m.facade_tall, did)
        for side in (-1, 1):
            city.fbox(f, side * width * 0.4, -depth / 2, base,
                      0.32, 0.45, height + 0.3, m.limestone, did)
        base += height
        city.fbox(f, 0, 0, base - 0.44, width + 0.34, depth + 0.34, 0.45, m.patina, did)
        if k == 2:
            city.fbox(f, 0, 0, base, width * 0.8, depth * 0.8, 0.75, m.lantern, did)
            city.fbox(f, 0, 0, base + 0.75, width, depth, 0.32, m.copper, did)


def market_hall(city, did):
    """Mercado da bacia. Nave envidraçada, duas alas de tijolo e um campanário."""
    m = city.m
    f = Frame(V((2.0, 7)), V((1, 0)))
    city.claim_rect(f, 10, 10)
    blk_pad(city, f, 20, 20, did, m.stone)
    for side in (-1, 1):
        u = side * 5.75
        city.fbox(f, u, 0, 0, 4.3, 14, 4.5, m.brick, did)
        gable_roof(city, f, u, 0, 4.5, False, 14.4, 4.6, 1.8, m.clay, did)
        for v in range(-6, 7, 3):
            city.fbox(f, u + side * 2.15, v, 0, 0.42, 0.44, 4.8, m.limestone, did)
        for v in (-5, 1, 6):
            tree(city, f.at(side * 9, v), did, random.Random(v))
    city.fbox(f, 0, 0, 0, 7.2, 13.8, 6, m.stone_f, did)
    city.fbox(f, 0, -7, 0, 6.7, 0.25, 5.9, m.night_glass, did)
    for i in range(-3, 4):
        city.fbox(f, i, -7.16, 0, 0.16, 0.22, 6, m.limestone, did)
    # Cobertura curva de cobre, com nervuras nas juntas.
    for i in range(10):
        a, b = math.pi * i / 10, math.pi * (i + 1) / 10
        def arch(angle, v):
            return f.at(3.63 * math.cos(angle), v, 6 + 3.12 * math.sin(angle))
        city.beam(arch(a, 0), arch(b, 0), 14.2, 0.23, m.patina, did)
        for v in (-7.2, -3.6, 0, 3.6, 7.2):
            city.rod(arch(a, v), arch(b, v), 0.12, m.limestone, did)
    for v in (-7, 7):
        city.fadd(f, city.hemi, 0, v, 6, (7.15, 0.22, 6.14), m.night_glass, did)
        for offset in (-2, -1, 0, 1, 2):
            city.fbox(f, offset, v, 6, 0.14, 0.3, 3.05 - 0.14 * offset**2, m.limestone, did)
    city.fbox(f, 0, 0, 9.05, 1.4, 12, 0.5, m.lantern, did)
    city.fbox(f, 0, 0, 9.55, 1.75, 12.4, 0.2, m.copper, did)
    u, v = -5.8, -5.7
    city.fbox(f, u, v, 0, 4.5, 4.5, 12.5, m.brick, did)
    for z in (6.5, 9, 12.5):
        city.fbox(f, u, v, z, 4.95, 4.95, 0.46, m.limestone, did)
    city.fadd(f, city.pyramid, u, v, 12.96, (6.8, 6.8, 4.6), m.patina, did, math.pi / 4)
    city.rod(f.at(u, v, 17.5), f.at(u, v, 19.6), 0.13, m.copper, did)
    clock_face(city, f, u, v - 2.28, 10.9, 1.38, did)
    city.light(f.at(0, -8.5, 4), SODIUM, 640, did, cutoff=12, always=True)


def clock_face(city, f, u, v, z, r, did):
    m = city.m
    center = f.at(u, v, z)
    rot = (math.pi / 2, 0, f.rz)
    city.add(city.cyl, center, (r * 2, r * 2, 0.1), m.lantern, did, rot)
    city.ring(*center, r, m.copper, did, thick=True, rot=rot)
    for dx, dz in ((-0.6, 0.42), (0.28, 0.44)):
        city.rod(f.at(u, v - 0.13, z), f.at(u + dx * r, v - 0.13, z + dz * r),
                 0.083 * r, m.core_metal, did)


def blk_oldtown(city, f, bw, bd, did, rng):
    """Cidade velha: sobrados geminados em volta de um pátio, telhado de cobre
    oxidado, ardósia ou telha."""
    m = city.m
    blk_pad(city, f, bw, bd, did)
    inset = 0.5
    depth = min(3.8, bd * 0.36)
    roof = rng.choices((m.verdigris, m.slate, m.clay), (3, 3, 2))[0]
    base = rng.uniform(4.2, 7.0)
    walls = (m.brick, m.stone_f, m.plaster)
    for side in (-1, 1):
        dv = side * (bd / 2 - inset - depth / 2)
        u, end = -bw / 2 + inset, bw / 2 - inset
        while end - u > 1.6:
            w = min(rng.uniform(2.4, 4.4), end - u)
            if end - u - w < 1.6:
                w = end - u
            h = base + rng.choice((-0.8, 0.0, 0.0, 1.1, 2.2))
            cu = u + w / 2
            city.fbox(
                f, cu, dv, 0, w - 0.05, depth, h, rng.choices(walls, (5, 2, 2))[0], did
            )
            gable_roof(
                city,
                f,
                cu,
                dv,
                h,
                True,
                w - 0.05,
                depth,
                rng.uniform(1.0, 1.6),
                roof,
                did,
            )
            if side < 0:
                tenement(city, f, cu, dv, w, depth, h, did)
            if rng.random() < 0.22:
                city.fbox(
                    f,
                    cu + w * 0.25,
                    dv - side * depth * 0.2,
                    h,
                    0.5,
                    0.5,
                    1.7,
                    m.concrete_dark,
                    did,
                )
            u += w
    inner = bd - 2 * (inset + depth)
    if inner > 1.8:
        for side in (-1, 1):
            w = rng.uniform(3.0, 4.2)
            du = side * (bw / 2 - inset - w / 2)
            h = base + rng.uniform(-0.5, 1.5)
            city.fbox(
                f, du, 0, 0, w, inner + 0.1, h, rng.choices(walls, (5, 2, 2))[0], did
            )
            gable_roof(
                city,
                f,
                du,
                0,
                h,
                False,
                inner + 0.1,
                w,
                rng.uniform(1.0, 1.5),
                roof,
                did,
            )


def roof_services(city, f, dv, z, width, depth, did):
    """Platibanda, dutos e condensadores em coordenadas locais da laje."""
    m = city.m
    center = f.at(0, dv)
    rng = random.Random(round(center.x * 311 + center.y * 457))
    for side in (-1, 1):
        city.fbox(f, 0, dv + side * (depth - 0.13) / 2, z, width, 0.13, 0.27, m.stone, did)
        city.fbox(f, side * (width - 0.13) / 2, dv, z, 0.13, depth, 0.27, m.stone, did)
    sign = rng.choice((-1, 1))
    x = sign * width * 0.29
    h = rng.uniform(0.64, 1.47)
    city.fbox(f, x, dv, z, 1.55, 1.6, h, m.concrete_dark, did)
    city.fbox(f, x, dv, z + h, 1.73, 1.78, 0.14, m.slate, did)
    if rng.random() < 0.46:
        p = f.at(x, dv)
        mast = z + h + rng.uniform(1.6, 3.7)
        city.cylinder(p.x, p.y, z + h, 0.055, mast - z - h, m.metal, did, city.cyl8)
        for i in range(3):
            city.fbox(f, x, dv, mast - 0.36 * i, 0.87 + i * 0.28, 0.06, 0.06, m.wire, did)
    count = max(1, int(width / 4))
    city.fbox(f, 0, dv, z, abs(x) * 2, 0.45, 0.3, m.metal, did)
    for i in range(count):
        u = -x + sign * i * 1.34
        p = f.at(u, dv)
        city.fbox(f, u, dv, z, 1.15, 1.15, 0.72, m.metal, did)
        city.cylinder(p.x, p.y, z + 0.72, 0.43, 0.05, m.wire, did)
        city.cylinder(p.x, p.y, z + 0.77, 0.12, 0.06, m.metal, did, city.cyl8)


def blk_slabs(city, f, bw, bd, did, rng):
    """Blocos de moradia em concreto ou uma torre sobre embasamento."""
    m = city.m
    blk_pad(city, f, bw, bd, did)
    if min(bw, bd) >= 9.0 and rng.random() < 0.3:
        s = min(bw, bd) - 3.0
        h = rng.uniform(15.0, 24.0)
        city.fbox(f, 0, 0, 0, bw - 1.2, bd - 1.2, 2.8, m.facade, did)
        setbacks(city, f, s, s, 2.8, h, did)
        p = f.at(s * 0.2, -s * 0.2)
        city.cylinder(p.x, p.y, h, 0.1, 3.0, m.metal, did, city.cyl8)
        return
    h = rng.uniform(8.0, 13.5)
    if bd < 8.0:
        city.fbox(f, 0, 0, 0, bw - 1.2, bd - 1.2, h, m.facade, did)
        roof_services(city, f, 0, h, bw - 1.2, bd - 1.2, did)
        return
    depth = min(3.4, bd * 0.3)
    for side in (-1, 1):
        dv = side * (bd / 2 - 0.6 - depth / 2)
        city.fbox(f, 0, dv, 0, bw - 1.6, depth, h, m.facade, did)
        city.fbox(f, 0, dv, h - 0.22, bw - 1.25, depth + 0.4, 0.32, m.slate, did)
        for z in range(3, int(h), 3):
            city.fbox(f, 0, dv - depth / 2, z, bw - 1.35, 0.95, 0.27, m.limestone, did)
        roof_services(city, f, dv, h + 0.1, bw - 1.25, depth + 0.4, did)


def blk_workshops(city, f, bw, bd, did, rng):
    """Fileira de oficinas com portões de enrolar e o pátio na frente."""
    m = city.m
    blk_pad(city, f, bw, bd, did, m.concrete)
    n = max(2, int((bw - 1) // 4.2))
    w = (bw - 1.0) / n
    depth = bd * 0.55
    dv = bd / 2 - 0.5 - depth / 2
    roof = rng.choice((m.shed, m.rust, m.verdigris))
    for k in range(n):
        du = -bw / 2 + 0.5 + (k + 0.5) * w
        h = rng.uniform(3.2, 4.4)
        city.fbox(f, du, dv, 0, w - 0.3, depth, h, m.workshop, did)
        gable_roof(city, f, du, dv, h, False, depth, w - 0.3, 1.0, roof, did)
    for _ in range(rng.randint(1, 3)):
        city.fbox(
            f,
            rng.uniform(-bw, bw) * 0.35,
            -bd / 2 + 1.6,
            0,
            2.4,
            1.2,
            rng.uniform(0.8, 2.2),
            rng.choice(m.containers),
            did,
        )


def blk_industrial(city, f, bw, bd, did, rng):
    """Galpão de fábrica, escritório na frente e pátio com tanques ou carga."""
    m = city.m
    blk_pad(city, f, bw, bd, did, m.concrete)
    wu, wv = bw * rng.uniform(0.55, 0.72), bd - 1.4
    du = -bw / 2 + 0.7 + wu / 2
    h = rng.uniform(4.6, 7.2)
    roll = rng.random()
    if roll < 0.45:
        sawtooth(city, f, du, 0.0, wu, wv, h, max(2, int(wu // 3.2)), m.facade_ind, did)
    else:
        city.fbox(f, du, 0, 0, wu, wv, h, m.facade_ind, did)
        if roll < 0.8:
            gable_roof(
                city, f, du, 0, h, True, wu, wv, 1.6, rng.choice((m.shed, m.rust)), did
            )
        else:
            city.fbox(f, du, 0, h, wu * 0.7, 1.6, 1.1, m.shed, did)
            city.fbox(f, du, -0.83, h + 0.15, wu * 0.66, 0.06, 0.8, m.skylight, did)
    yard = (du + wu / 2 + bw / 2) / 2
    ywid = bw / 2 - (du + wu / 2)
    if ywid > 2.2:
        oh = rng.uniform(4.0, 6.5)
        city.fbox(
            f, yard, bd / 2 - 2.3, 0, min(4.0, ywid - 0.6), 3.2, oh, m.facade, did
        )
    r = rng.random()
    if r < 0.35 and ywid > 3.0:
        for k in (-1, 1):
            p = f.at(yard, -bd * 0.18 + k * 1.6)
            hh = rng.uniform(2.6, 4.2)
            city.cylinder(p.x, p.y, 0, 1.2, hh, m.shed, did)
            city.add(city.hemi, (p.x, p.y, hh), (2.4, 2.4, 0.6), m.shed, did)
    elif r < 0.65 and ywid > 3.0:
        for s in range(rng.randint(1, 3)):
            city.fbox(
                f,
                yard,
                -bd * 0.2,
                s * 2.5,
                2.4,
                6.0,
                2.5,
                rng.choice(m.containers),
                did,
            )
    if rng.random() < 0.18:
        p = f.at(du + wu * 0.3, wv * 0.3)
        chimney(city, p.x, p.y, 0.55, rng.uniform(13.0, 20.0), did)
    if rng.random() < 0.3:
        p = f.at(yard, 0.0)
        city.light((p.x, p.y, 6.0), SODIUM, 700, did, cutoff=14)


def blk_port(city, f, bw, bd, did, rng, *, polish=False):
    """Armazém do porto, telhado de chapa, e o pátio de contêineres."""
    m = city.m
    p = m.pilot
    blk_pad(city, f, bw, bd, did, p.tarmac if polish else p.asphalt)
    wv = bd * rng.uniform(0.5, 0.62)
    dv = bd / 2 - 0.6 - wv / 2
    h = rng.uniform(4.2, 5.8)
    width = bw - 1.2
    footing = p.formwork if polish else p.concrete
    stepped = polish and bd >= 7.5 and bw < 11.5
    barrel = polish and bd >= 7.5 and bw >= 11.5
    if stepped:
        h += 0.9
    city.fbox(f, 0, dv, 0.13, width, wv, 0.55, footing, did)
    city.fbox(f, 0, dv, 0.68, width, wv, h - 0.68, footing if stepped else p.brick, did)
    roof = rng.choice((p.green, p.ochre, p.steel))
    if barrel:
        # Armazém de expedição abobadado, com costelas externas de aço.
        arch = mk_prism("dock_barrel_roof", [
            (-0.5, 0), (-0.44, 0.46), (-0.28, 0.82), (0, 1),
            (0.28, 0.82), (0.44, 0.46), (0.5, 0),
        ])
        city.fadd(f, arch, 0, dv, h, (wv + 0.23, width + 0.31, 2.28), p.zinc, did, math.pi / 2)
        for fraction in (-0.45, -0.225, 0.0, 0.225, 0.45):
            city.fadd(f, arch, width * fraction, dv, h, (wv + 0.31, 0.14, 2.38), p.iron, did, math.pi / 2)
    elif stepped:
        # Oficina de máquinas com corpo alto para o duto da exaustão.
        city.fbox(f, 0, dv, h, width + 0.19, wv + 0.21, 0.22, p.iron, did)
        city.fbox(f, -width * 0.21, dv, h + 0.22, width * 0.46, wv * 0.83, 1.95, p.formwork, did)
        city.fbox(f, -width * 0.21, dv, h + 2.17, width * 0.49, wv * 0.89, 0.22, p.zinc, did)
        city.fbox(f, -width * 0.21, dv - wv * 0.43, h + 1.08, width * 0.37, 0.16, 0.73, p.glass, did)
        ventilation_module(city, f, width * 0.24, dv, h + 0.22, did)
        duct = f.at(width * 0.24, dv)
        city.cylinder(duct.x, duct.y, h + 1.30, 0.37, 1.17, p.iron, did, city.cyl8)
        city.cylinder(duct.x, duct.y, h + 2.47, 0.55, 0.17, p.zinc, did, city.cyl8)
    else:
        gable_roof(city, f, 0, dv, h, True, width + 0.2, wv + 0.22, 1.4, roof, did)
        # Na saída da rotatória, a cumeeira fica rente para deixar a rota visível.
        if polish and f.c.y < -30.0:
            city.fbox(f, 0, dv, h + 1.36, width + 0.25, 0.20, 0.14, p.iron, did)
            for u in (-width * 0.35, 0.0, width * 0.35):
                for side in (-1, 1):
                    city.beam(f.at(u, dv, h + 1.48), f.at(u, dv + side * (wv + 0.12) / 2, h + 0.12), 0.095, 0.09, p.zinc, did)
    south = dv - wv / 2
    if width >= 4.5:
        city.fbox(f, -width / 4, south - 0.08, 0.68, width * 0.36, 0.22, 2.5, p.steel, did)
        city.fbox(f, width / 4, south - 0.07, 2.55, width * 0.28, 0.16, 0.68, p.glass, did)
        city.fbox(f, -width / 4, south - 0.43, 3.22, width * 0.45, 0.93, 0.19, p.ochre, did)
        if polish:
            for u in (-width * 0.46, 0, width * 0.46):
                city.fbox(f, u, south - 0.12, 0.31, 0.30, 0.45, h - 0.4, footing, did)
            if stepped or barrel:
                city.light(f.at(-width / 4, south - 0.65, 3.23), WARM, 320, did, cutoff=7, radius=0.4, shadow=True)
    if not (stepped or barrel) and width >= 8.5 and wv >= 3.0:
        city.fbox(f, width * 0.18, dv, h + 0.9, width * 0.48, 1.55, 1.15, p.concrete, did)
        city.fbox(f, width * 0.18, dv - 0.8, h + 1.42, width * 0.41, 0.12, 0.42, p.glass, did)
        city.fbox(f, width * 0.18, dv, h + 2.05, width * 0.5, 1.75, 0.22, p.steel, did)
        if polish:
            ventilation_module(city, f, -width * 0.28, dv, h + 1.22, did)
    yv = -bd / 2 + 0.6 + (bd - wv - 1.8) / 2
    for k in range(int((bw - 2) // 6.4)):
        for s in range(rng.randint(0, 3)):
            city.fbox(
                f,
                -bw / 2 + 1 + 3.1 + k * 6.4,
                yv,
                s * 2.5,
                6.0,
                2.4,
                2.5,
                rng.choice(m.containers),
                did,
            )


def blk_yard(city, f, bw, bd, did, rng):
    """Pátio de contêineres em fileiras, cada fileira de uma cor."""
    m = city.m
    blk_pad(city, f, bw, bd, did, m.concrete)
    rows = int((bd - 0.8) // 2.7)
    for j in range(rows):
        color = rng.choice(m.containers)
        dv = -bd / 2 + 0.4 + 1.35 + j * 2.7
        for k in range(int((bw - 0.8) // 6.3)):
            for s in range(rng.randint(1, 4)):
                mat = color if rng.random() < 0.7 else rng.choice(m.containers)
                city.fbox(
                    f,
                    -bw / 2 + 0.4 + 3.15 + k * 6.3,
                    dv,
                    s * 2.6,
                    6.0,
                    2.4,
                    2.6,
                    mat,
                    did,
                )


def blk_admin(city, f, bw, bd, did, rng):
    """Repartições antigas: prédio de pátio em pedra, torre de escritórios ou
    salão de cúpula verde."""
    m = city.m
    blk_pad(city, f, bw, bd, did)
    roll = rng.random()
    if roll < 0.5:
        h = rng.uniform(7.0, 9.5)
        depth = 3.4
        for side in (-1, 1):
            dv = side * (bd / 2 - 0.6 - depth / 2)
            city.fbox(f, 0, dv, 0, bw - 1.2, depth, h, m.stone_f, did)
            city.fbox(f, 0, dv, h, bw - 1.0, depth + 0.3, 0.35, m.concrete_dark, did)
            if side > 0:
                roof_services(city, f, dv, h + 0.35, bw - 1, depth + 0.3, did)
            else:
                for sign in (-1, 1):
                    u = sign * (bw / 2 - 2.25)
                    city.fbox(f, u, dv, h + 0.35, 1.45, 1.85, 0.38, m.metal, did)
                    city.fbox(f, u, dv, h + 0.73, 1.28, 1.67, 0.06, m.night_glass, did)
                    city.fbox(f, u, dv, h + 0.79, 1.28, 0.1, 0.06, m.metal, did)
                    city.fbox(f, u, dv - depth / 2, 0, 0.36, 0.4, h, m.stone, did)
            du = side * (bw / 2 - 0.6 - depth / 2)
            city.fbox(f, du, 0, 0, depth, bd - 1.2 - 2 * depth, h, m.stone_f, did)
        if rng.random() < 0.5:
            dome = rng.choice((m.verdigris, m.copper))
            city.fadd(
                f,
                city.hemi,
                0,
                -(bd / 2 - 0.6 - depth / 2),
                h + 0.35,
                (3.2, 3.2, 2.4),
                dome,
                did,
            )
    elif roll < 0.8:
        s = min(bw, bd) - 4.0
        h = rng.uniform(16.0, 27.0)
        city.fbox(f, 0, 0, 0, bw - 1.2, bd - 1.2, 3.5, m.stone_f, did)
        setbacks(city, f, s, s, 3.5, h, did)
        city.cylinder(f.c.x, f.c.y, h + 0.6, 0.12, 4.0, m.metal, did, city.cyl8)
    else:
        w, d = bw - 3.0, bd - 3.0
        city.fbox(f, 0, 0, 0, w, d, 6.0, m.stone_f, did)
        city.fadd(
            f,
            city.hemi,
            0,
            0,
            6.0,
            (min(w, d) * 0.7,) * 2 + (min(w, d) * 0.45,),
            m.verdigris,
            did,
        )
        for su in (-1, 1):
            for sv in (-1, 1):
                city.fbox(
                    f,
                    su * (w / 2 - 1.0),
                    sv * (d / 2 - 1.0),
                    6.0,
                    2.0,
                    2.0,
                    1.6,
                    m.stone_f,
                    did,
                )


def blk_park(city, f, bw, bd, did, rng):
    m = city.m
    blk_pad(city, f, bw, bd, did, m.grass, h=0.1)
    city.fbox(f, 0, 0, 0, bw, 0.9, 0.13, m.sidewalk, did)
    city.fbox(f, 0, 0, 0, 0.9, bd, 0.13, m.sidewalk, did)
    for _ in range(int(bw * bd / 12)):
        du, dv = (
            rng.uniform(-bw / 2 + 1, bw / 2 - 1),
            rng.uniform(-bd / 2 + 1, bd / 2 - 1),
        )
        if abs(du) > 1.4 and abs(dv) > 1.4:
            tree(city, f.at(du, dv), did, rng)


def blk_empty(city, f, bw, bd, did, rng):
    """Lote vazio: o terreno fica reservado, sem prédio."""


def blk_campus(city, f, bw, bd, did, rng):
    """Campus de AURORA: salas de máquinas baixas e unidades de resfriamento."""
    m = city.m
    z = PLATEAU_H
    city.fbox(f, 0, 0, z, bw, bd, 0.1, m.concrete, did)
    h = rng.uniform(2.2, 3.2)
    city.fbox(f, 0, 0.6, z, bw - 1.4, bd - 2.6, h, m.facade_ind, did)
    for k in range(int((bw - 2) // 2.6)):
        city.fbox(
            f, -bw / 2 + 1.6 + k * 2.6, -bd / 2 + 0.8, z, 1.6, 1.0, 1.1, m.metal, did
        )


BLOCK_BUILDERS = {
    "oldtown": blk_oldtown,
    "slabs": blk_slabs,
    "workshops": blk_workshops,
    "industrial": blk_industrial,
    "port": blk_port,
    "yard": blk_yard,
    "admin": blk_admin,
    "park": blk_park,
    "campus": blk_campus,
    "empty": blk_empty,
}
# Mistura de quarteirões em cada estilo de bairro (tipo, peso).
ZONE_MIX = {
    "port": (("port", 8), ("industrial", 2)),
    "yard": (("yard", 8), ("port", 2)),
    "industrial": (("industrial", 7), ("workshops", 2), ("port", 1)),
    "oldtown": (("oldtown", 16), ("admin", 2), ("park", 2)),
    "slabs": (("slabs", 13), ("oldtown", 3), ("park", 2), ("industrial", 2)),
    "workshops": (("workshops", 5), ("industrial", 4), ("slabs", 1)),
    "admin": (("admin", 9), ("oldtown", 6), ("slabs", 3), ("park", 2)),
    "campus": (("campus", 2), ("empty", 3)),
    "mixed": (("oldtown", 5), ("industrial", 4), ("slabs", 3), ("park", 1)),
}
VIEW = (-134.0, -84.0, 134.0, 132.0)  # parte do chão que aparece na câmera


def fit_block(city, f, bw, bd, poly, plateau, step=2.0):
    """Maior retângulo livre dentro do quarteirão: (du, dv, largura, fundo).

    O quarteirão é amostrado numa grade; o retângulo usa só pontos dentro do
    bairro, em terra, fora das ruas e do que já foi ocupado. Assim as bordas
    dos bairros ganham lotes menores e irregulares, em vez de buracos.
    """
    nu, nv = max(2, math.ceil(bw / step)), max(2, math.ceil(bd / step))
    us = [-bw / 2 + bw * i / nu for i in range(nu + 1)]
    vs = [-bd / 2 + bd * j / nv for j in range(nv + 1)]

    def good(u, v):
        p = f.at(u, v)
        if not L.point_in_poly(p.x, p.y, poly) or not L.on_land(p.x, p.y):
            return False
        if L.on_plateau(p.x, p.y) != plateau:
            return False
        return not city.blocked(p.x, p.y, 0.5, 0.6)

    bad = [[0 if good(u, v) else 1 for v in vs] for u in us]
    # Soma acumulada: quantos pontos ruins há em cada retângulo, em O(1).
    acc = [[0] * (nv + 2) for _ in range(nu + 2)]
    for i in range(nu + 1):
        for j in range(nv + 1):
            acc[i + 1][j + 1] = bad[i][j] + acc[i][j + 1] + acc[i + 1][j] - acc[i][j]
    if acc[nu + 1][nv + 1] == 0:
        return 0.0, 0.0, bw, bd
    best, best_area = None, 18.0
    for i0 in range(nu + 1):
        for i1 in range(i0 + 1, nu + 1):
            w = us[i1] - us[i0]
            if w < 4.0:
                continue
            for j0 in range(nv + 1):
                for j1 in range(j0 + 1, nv + 1):
                    d = vs[j1] - vs[j0]
                    if d < 3.6 or w * d <= best_area:
                        continue
                    n_bad = (
                        acc[i1 + 1][j1 + 1]
                        - acc[i0][j1 + 1]
                        - acc[i1 + 1][j0]
                        + acc[i0][j0]
                    )
                    if n_bad == 0:
                        best_area = w * d
                        best = ((us[i0] + us[i1]) / 2, (vs[j0] + vs[j1]) / 2, w, d)
    return best


def civic_garden(city, f, w, d, did, rng):
    """Alameda de tílias em torno de uma fonte de cobre."""
    m = city.m
    blk_pad(city, f, w, d, did, m.stone, h=0.1)
    for side in (-1, 1):
        for end in (-1, 1):
            u, v = side * (w / 2 - 1.55), end * (d / 2 - 1.48)
            city.fbox(f, u, v, 0.1, 2.5, 2.3, 0.16, m.grass, did)
            tree(city, f.at(u, v), did, rng, z=0.26)
        city.fbox(f, side * 3.5, 0, 0.1, 0.62, 2.2, 0.42, m.copper, did)
        city.fbox(f, side * 3.76, 0, 0.52, 0.12, 2.2, 0.5, m.slate, did)
    x, y = f.c.x, f.c.y
    city.cylinder(x, y, 0.1, 2.45, 0.32, m.limestone, did)
    city.cylinder(x, y, 0.42, 2.14, 0.07, m.water, did)
    city.cylinder(x, y, 0.49, 0.51, 1.14, m.patina, did)
    city.cylinder(x, y, 1.63, 1.2, 0.21, m.copper, did)
    city.cylinder(x, y, 1.84, 0.25, 0.86, m.patina, did)
    city.light(f.at(0, -1, 2.1), WARM, 160, did, cutoff=7, always=True)


def market_quarter(city, district_of):
    """Pátios residenciais e jardins alinhados às ruas do centro histórico."""
    rng = random.Random(82)
    for x, y, w, d, build in (
        (-40.5, 23, 10, 14, blk_oldtown), (-23.5, 23, 10, 14, blk_oldtown),
        (-40.5, 3, 10, 11, blk_oldtown), (-23.5, 3, 10, 11, civic_garden),
        (-23.5, -12.5, 9, 6.5, blk_oldtown), (-4, -12.5, 14, 6.5, blk_oldtown),
        (-6, 26.5, 11, 6, blk_oldtown), (8, 26.5, 10, 6, blk_oldtown),
        (28, 26.5, 13, 6, blk_workshops), (27, 12.5, 11, 8, blk_slabs),
        (-58, 23, 9, 14, blk_park), (-58, 10, 9, 8, blk_oldtown),
        (-52, -44, 10, 12, blk_yard), (44, -35, 12, 9, blk_port),
        (57, 10, 13, 11, blk_workshops), (56, 26.5, 16, 6, blk_industrial),
    ):
        f = Frame(V((x, y)), V((1, 0)))
        build(city, f, w, d, district_of(x, y), rng)
        city.claim_rect(f, w / 2, d / 2)


def build_blocks(city, district_of, rng):
    """Quarteirões de cada bairro, na grade do bairro. Um quarteirão que bate
    em rua, setor ou água encolhe até caber."""
    placed = 0
    for name, style, ang, (bw, bd), street, poly in L.ZONES:
        a = math.radians(ang)
        n = Vector((math.cos(a), math.sin(a), 0.0))
        t = Vector((-n.y, n.x, 0.0))
        o = V(poly[0])
        xs, ys = [p[0] for p in poly], [p[1] for p in poly]
        x0, y0 = max(min(xs), VIEW[0]), max(min(ys), VIEW[1])
        x1, y1 = min(max(xs), VIEW[2]), min(max(ys), VIEW[3])
        corners = [V((x, y)) - o for x in (x0, x1) for y in (y0, y1)]
        us = [c.dot(n) for c in corners]
        vs = [c.dot(t) for c in corners]
        pu, pv = bw + street, bd + street
        plateau = style == "campus"
        kinds, weights = zip(*ZONE_MIX[style])
        for i in range(math.floor(min(us) / pu), math.ceil(max(us) / pu) + 1):
            for j in range(math.floor(min(vs) / pv), math.ceil(max(vs) / pv) + 1):
                c = o + n * (i * pu) + t * (j * pv)
                if name == "entremeios" and abs(c.x) < 102 and c.y < 90:
                    continue
                fit = fit_block(city, Frame(c, n), bw, bd, poly, plateau)
                if fit is None:
                    continue
                du, dv, w, d = fit
                if min(w, d) < 5 and not plateau:
                    continue
                g = Frame(c + n * du + t * dv, n)
                kind = rng.choices(kinds, weights)[0]
                # A faixa estreita ao pé da muralha é um passeio arborizado.
                if -49 < g.c.x < 54 and 35 < g.c.y < 41:
                    continue
                if min(w, d) < 8.0 and kind in ("admin", "yard"):
                    kind = "slabs" if kind == "admin" else "port"
                did = district_of(g.c.x, g.c.y)
                if city.polish and name == "porto_leste" and kind == "port":
                    blk_port(city, g, w, d, did, rng, polish=True)
                else:
                    BLOCK_BUILDERS[kind](city, g, w, d, did, rng)
                city.claim_rect(g, w / 2, d / 2)
                placed += 1
    print(f"[city-map] {placed} quarteirões")


def riverside_trees(city, rng):
    """Árvores na beira do canal, do lado norte."""
    for p in resample(L.offset_line(L.RIVER, L.RIVER_W / 2 + 2.2), 4.0):
        if L.on_land(p.x, p.y) and city.free(p.x, p.y, 1.0, 0.4, False):
            tree(city, p, None, rng)
            city.claim(p.x, p.y, 1.2)


# ------------------------------------------------------------------ render
def setup_world(city):
    """Cada proposta usa a mesma implantação e varia apenas luz e exposição."""
    scene = city.scene
    lighting = LIGHTING[city.look]
    world = bpy.data.worlds.new(city.look)
    scene.world = world
    if world.node_tree is None:
        world.use_nodes = True
    k = Kit(world.node_tree)
    for node in list(k.n):
        k.n.remove(node)
    out = k.node("ShaderNodeOutputWorld")
    bg = k.node("ShaderNodeBackground")
    coord = k.node("ShaderNodeTexCoord")
    ramp = k.node("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (*lighting.horizon, 1.0)
    ramp.color_ramp.elements[1].position = 0.6
    ramp.color_ramp.elements[1].color = (*lighting.zenith, 1.0)
    k.feed(
        ramp.inputs["Fac"],
        k.math("MAXIMUM", k.xyz(coord.outputs["Generated"])["Z"], 0.0),
    )
    k.l.new(ramp.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = lighting.sky_strength
    k.l.new(bg.outputs[0], out.inputs["Surface"])

    data = bpy.data.lights.new("sun", "SUN")
    data.energy = lighting.sun_energy
    data.color = lighting.sun_color
    data.angle = math.radians(lighting.sun_angle)
    if city.polish:
        data.use_shadow_jitter = True
    sun = bpy.data.objects.new("sun", data)
    scene.collection.objects.link(sun)
    el, az = math.radians(lighting.elevation), math.radians(lighting.azimuth)
    to_sun = Vector(
        (math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el))
    )
    sun.rotation_euler = (-to_sun).to_track_quat("-Z", "Y").to_euler()


def setup_camera(city, width, height):
    scene = city.scene
    data = bpy.data.cameras.new("map_cam")
    data.type = "ORTHO"
    data.ortho_scale = L.ORTHO_SCALE
    data.clip_start = 150.0
    data.clip_end = 650.0
    cam = bpy.data.objects.new("map_cam", data)
    scene.collection.objects.link(cam)
    el = math.radians(L.CAMERA_ELEVATION)
    target = Vector(L.CAMERA_TARGET)
    yaw = math.radians(L.CAMERA_YAW)
    cam.location = target + Vector((
        math.sin(yaw) * math.cos(el), -math.cos(yaw) * math.cos(el), math.sin(el)
    )) * 350
    cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    return cam


def set_lights(city, on):
    for mat in bpy.data.materials:
        tree = mat.node_tree
        if tree and "LIGHTS" in tree.nodes:
            tree.nodes["LIGHTS"].outputs[0].default_value = 1.0 if on else 0.0
    for obj in city.switch_lights:
        obj.hide_render = not on


def render_beauty(city, path, samples):
    scene = city.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.eevee.taa_render_samples = samples
    scene.eevee.use_raytracing = True
    scene.eevee.use_shadows = True
    if city.polish:
        eevee = scene.eevee
        eevee.use_fast_gi = True
        eevee.fast_gi_method = "GLOBAL_ILLUMINATION"
        eevee.fast_gi_resolution = "2"
        eevee.fast_gi_ray_count = 3
        eevee.fast_gi_step_count = 12
        eevee.fast_gi_distance = 14.0
        eevee.fast_gi_thickness_near = 0.22
    scene.render.film_transparent = False
    scene.render.dither_intensity = 1.0
    vs = scene.view_settings
    vs.view_transform = "AgX"
    for look in ("AgX - Medium High Contrast", "Medium High Contrast", "None"):
        try:
            vs.look = look
            break
        except TypeError:
            continue
    vs.exposure = LIGHTING[city.look].exposure
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.color_depth = "8"
    scene.render.filepath = str(path)
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print(f"[city-map] {path.name} em {time.time() - t:.1f}s")


def render_sector_details(city, out, samples):
    """Câmeras das fichas. O alvo e a escala acompanham a altura de cada instalação."""
    scene = city.scene
    map_camera = scene.camera
    width, height = scene.render.resolution_x, scene.render.resolution_y
    data = bpy.data.cameras.new("sector_detail")
    data.type = "ORTHO"
    camera = bpy.data.objects.new("sector_detail", data)
    scene.collection.objects.link(camera)
    scene.camera = camera
    scene.render.resolution_x, scene.render.resolution_y = 960, 600
    # Deslocamento do alvo, posição relativa da câmera e largura em unidades da cena.
    shots = {
        "vila-variaveis": ((-2, -3, 6), (-10, -39, 31), 37),
        "vale-condicoes": ((0, -2, 8), (25, -23, 31), 37),
        "ninho-listas": ((0, 0, 7), (-12, -36, 29), 39),
        "montanha-loops": ((0, 0, 7), (-33, -17, 21), 42),
        "floresta-funcoes": ((0, 0, 8), (-9, -30, 30), 39),
        "cripta-dicionarios": ((0, 0, 7), (5, -31, 22), 40),
        "fortaleza-oop": ((0, 0, 6), (26, -15, 23), 44),
        "bunker-excecoes": ((0, 0, 3), (29, 9, 20), 28),
        "refinaria-dados": ((0, 0, 5), (13, -31, 22), 27),
        "sala-comando-visual": ((0, 0, 6), (-15, -32, 19), 27),
        "laboratorio-neural": ((0, 0, 6), (17, -32, 24), 26),
        "nucleo-sintetico": ((0, 0, 6), (11, -31, 21), 27),
        "camara-probabilidades": ((0, 0, 3), (16, -28, 15), 21),
        "cronograma-temporal": ((0, 0, 9), (-14, -28, 14), 35),
        "sintetizador-linguagem": ((0, 0, 5), (-16, -30, 28), 24),
        ORACLE: ((0, 0, 17), (12, -31, 18), 66),
    }
    centers = {sid: V(c) for sid, c, *_ in L.SURFACE}
    centers.update({sid: V(c, PLATEAU_H) for sid, c, _ in L.CORE})
    centers[ORACLE] = V(L.TOWER, PLATEAU_H)
    set_lights(city, True)
    for name, center in centers.items():
        shift, offset, scale = shots[name]
        target = center + Vector(shift)
        camera.location = target + Vector(offset)
        camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
        data.ortho_scale = scale
        render_beauty(city, out / f"{name}_detail.png", min(samples, 32))
    scene.camera = map_camera
    scene.render.resolution_x, scene.render.resolution_y = width, height
    bpy.data.objects.remove(camera, do_unlink=True)
    bpy.data.cameras.remove(data)


# Cor chapada de cada setor no passe de ID (componentes 0, 0.5 ou 1).
def id_palette(n):
    combos = [
        (r, g, b)
        for r in (0, 0.5, 1)
        for g in (0, 0.5, 1)
        for b in (0, 0.5, 1)
        if (r, g, b) != (0, 0, 0)
    ]
    combos.sort(key=lambda c: (-(c.count(1) + c.count(0)), c))
    return combos[:n]


def render_ids(city, path, colors):
    scene = city.scene
    for obj in scene.objects:
        if obj.type == "MESH":
            col = colors.get(obj.get("district", ""))
            obj.color = (*col, 1.0) if col else (0.0, 0.0, 0.0, 1.0)
    scene.render.engine = "BLENDER_WORKBENCH"
    shading = scene.display.shading
    shading.light = "FLAT"
    shading.color_type = "OBJECT"
    shading.show_shadows = False
    shading.show_cavity = False
    shading.show_specular_highlight = False
    scene.display.render_aa = "OFF"
    scene.render.film_transparent = True
    scene.render.dither_intensity = 0.0
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0.0
    scene.view_settings.gamma = 1.0
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    print(f"[city-map] {path.name} pronto")


def to_px(scene, cam, point):
    co = world_to_camera_view(scene, cam, Vector(point))
    w, h = scene.render.resolution_x, scene.render.resolution_y
    return [round(co.x * w, 1), round((1.0 - co.y) * h, 1)]


class Sight:
    """Diz se um ponto aparece na câmera ou está atrás de algum prédio."""

    def __init__(self, scene, cam):
        bpy.context.view_layer.update()
        self.scene = scene
        self.depsgraph = bpy.context.evaluated_depsgraph_get()
        self.to_cam = (
            cam.matrix_world.to_quaternion() @ Vector((0, 0, 1))
        ).normalized()

    def visible(self, point, skip=0.0):
        hit = self.scene.ray_cast(
            self.depsgraph, point + self.to_cam * skip, self.to_cam, distance=600.0
        )[0]
        return not hit


def smooth_flags(flags, min_run=3):
    """Desfaz trechos curtos no meio da linha (um poste ou um cabo na frente)."""
    out = list(flags)
    i = 0
    while i < len(out):
        j = i
        while j < len(out) and out[j] == out[i]:
            j += 1
        if j - i < min_run and i > 0 and j < len(out):
            for k in range(i, j):
                out[k] = not out[k]
        i = j
    return out


def split_runs(points, hidden):
    """Trechos visíveis e escondidos; cada um repete o primeiro ponto do seguinte."""
    runs, start = [], 0
    for i in range(1, len(hidden) + 1):
        if i == len(hidden) or hidden[i] != hidden[start]:
            seg = points[start : i + 1]
            if len(seg) >= 2:
                runs.append({"hidden": hidden[start], "points": seg})
            start = i
    return runs


def export_network(city, cam):
    """Traçado de cada ligação, nós dos setores e luzes de sinalização, em pixels."""
    scene = city.scene
    sight = Sight(scene, cam)

    def lifted(p):
        return Vector((p.x, p.y, ground_z(p) + 0.3))

    links = []
    for a, b, kind, pts in L.LINKS:
        world = [lifted(p) for p in resample(pts, 1.2)]
        hidden = smooth_flags([not sight.visible(p) for p in world])
        px = [to_px(scene, cam, p) for p in world]
        mid = len(px) // 2
        shown = [i for i, h in enumerate(hidden) if not h]
        if shown:
            mid = min(shown, key=lambda i: abs(i - len(px) // 2))
        links.append(
            {
                "from": a,
                "to": b,
                "kind": kind,
                "runs": split_runs(px, hidden),
                "mid": px[mid],
            }
        )

    nodes = {did: to_px(scene, cam, lifted(V(p))) for did, p in L.all_nodes().items()}
    signals = [
        {"district": did, "kind": kind, "px": to_px(scene, cam, p)}
        for did, kind, p in city.signals
        if sight.visible(p, skip=0.5)
    ]
    hidden_signals = len(city.signals) - len(signals)
    print(
        f"[city-map] rede: {len(links)} ligações, {len(signals)} sinais"
        f" ({hidden_signals} escondidos)"
    )
    return links, nodes, signals


# ------------------------------------------------------------------ main
def build_city(seed, look, *, service_additions=True):
    city = City(seed, look, service_additions=service_additions)
    rng = city.rng

    surface = [(sid, V(c), r) for sid, c, _, r, _ in L.SURFACE]
    core = [(cid, V(c), L.CORE_FACILITY_R) for cid, c, _ in L.CORE]
    core.append((ORACLE, V(L.TOWER), 8.0))

    def district_of(x, y):
        """Setor dono de um ponto, para a máscara de luz; None longe de todos."""
        pool, reach = (core, 7.0) if L.on_plateau(x, y) else (surface, 16.0)
        best, best_d = None, reach
        for did, c, r in pool:
            d = math.hypot(x - c.x, y - c.y) - r
            if d < best_d:
                best, best_d = did, d
        return best

    build_terrain(city)
    build_streets(city)
    build_rail(city)
    harbor_life(city)
    anchors = {}
    for sid, c, deg, _, _ in L.SURFACE:
        f = Frame(V(c), V(L.sector_frame(deg)))
        anchors[sid] = LANDMARKS[sid](city, f, sid, rng)
    anchors.update(build_core(city))
    build_network(city)
    for pts in L.PIPES:
        pipe_rack(city, pts, None)
    for pts in L.POWER_LINES:
        power_line(city, pts)
    market_hall(city, district_of(2, 7))
    market_quarter(city, district_of)
    # Passeio do cais, com guarda-corpo e postes nos extremos da orla.
    for x in range(-34, -4, 3):
        city.box(x, -23.55, 0, 0.19, 0.19, 1.12, city.m.metal)
        city.box(x + 1.5, -23.55, 1.08, 3, 0.12, 0.12, city.m.metal)
        if (x + 34) % 9 == 0:
            city.box(x, -23.55, 1.15, 0.4, 0.4, 0.44, city.m.lantern)
            city.light((x, -23.55, 1.75), WARM, 84, cutoff=5, always=True)
    riverside_trees(city, rng)
    build_blocks(city, district_of, rng)
    for width, pts in L.ROADS:
        streetlamps_along(city, pts, width, district_of, spacing=14.0)
    # Alamedas nas faixas livres, sem invadir cruzamentos ou trilhos.
    for width, path in L.ROADS:
        avenue = resample(path, 3.7)
        for p, q in pairwise(avenue):
            tangent = (q - p).normalized()
            for side in (-1, 1):
                pt = p + Vector((-tangent.y, tangent.x, 0)) * side * (width / 2 + 2.2)
                if city.free(pt.x, pt.y, 0.7, 0.25, False) and rng.random() < 0.52:
                    tree(city, pt, district_of(pt.x, pt.y), rng)
                    city.claim(pt.x, pt.y, 0.85)
    return city, anchors


def main():
    args = parse_args()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    t0 = time.time()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    city, anchors = build_city(args.seed, args.look)
    print(
        f"[city-map] cena montada: {len(city.scene.objects)} objetos em {time.time() - t0:.1f}s"
    )

    setup_world(city)
    cam = setup_camera(city, args.width, args.height)
    if args.save_blend:
        bpy.ops.wm.save_as_mainfile(filepath=str(out / "city_map.blend"))

    only = set(args.only.split(","))
    if "lit" in only:
        set_lights(city, True)
        render_beauty(city, out / "city_lit.png", args.samples)
    if "dark" in only:
        set_lights(city, False)
        render_beauty(city, out / "city_dark.png", args.samples)
    if "details" in only:
        render_sector_details(city, out, args.samples)

    order = [sid for sid, *_ in L.SURFACE] + [cid for cid, _, _ in L.CORE] + [ORACLE]
    colors = dict(zip(order, id_palette(len(order))))
    if "id" in only:
        render_ids(city, out / "city_id.png", colors)

    scene = city.scene
    links, nodes, signals = export_network(city, cam)
    origin = to_px(scene, cam, (0, 0, 0))
    plateau = to_px(scene, cam, (0, 0, PLATEAU_H))
    ex = to_px(scene, cam, (1, 0, 0))
    ey = to_px(scene, cam, (0, 1, 0))
    centers = {sid: (V(c), r, "surface", 0.0) for sid, c, _, r, _ in L.SURFACE}
    centers.update(
        {cid: (V(c), L.CORE_FACILITY_R, "core", PLATEAU_H) for cid, c, _ in L.CORE}
    )
    centers[ORACLE] = (V(L.TOWER), 8.0, "core", PLATEAU_H)
    districts = []
    for i, did in enumerate(order):
        c, r, kind, z = centers[did]
        districts.append(
            {
                "id": did,
                "kind": kind,
                "order": i,
                "ground": [round(c.x, 2), round(c.y, 2)],
                "radius": r,
                "center_px": to_px(scene, cam, (c.x, c.y, z)),
                "anchor_px": to_px(scene, cam, anchors[did]),
                "node_px": nodes[did],
                "id_color": [round(v * 255) for v in colors[did]],
            }
        )
    info = {
        "width": args.width,
        "height": args.height,
        "look": args.look,
        "vents": [{"px": to_px(scene, cam, p), "scale": scale} for p, scale in city.vents],
        "core": {"polygon": [list(p) for p in L.PLATEAU]},
        "ground_px": {
            "origin": origin,
            "plateau": plateau,
            "ex": [ex[0] - origin[0], ex[1] - origin[1]],
            "ey": [ey[0] - origin[0], ey[1] - origin[1]],
        },
        "districts": districts,
        "links": links,
        "signals": signals,
    }
    (out / "city_scene.json").write_text(json.dumps(info, indent=2), encoding="utf-8")
    print(f"[city-map] total {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
