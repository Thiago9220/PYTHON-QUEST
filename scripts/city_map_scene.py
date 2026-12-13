"""Monta a cidade de Python Quest no Blender e renderiza as camadas do mapa.

Roda dentro do Blender. Normalmente é chamado por scripts/build_city_map.py:

    blender -b --factory-startup -P scripts/city_map_scene.py -- --out DIR

Gera em DIR:
    city_dark.png   cidade comprometida (só AURORA acesa)
    city_lit.png    cidade restaurada (janelas, postes e equipamentos acesos)
    city_id.png     uma cor chapada por setor, usada para recortar as máscaras
    city_scene.json posição de cada setor, traçado da rede e luzes de sinalização
Com --save-blend também salva city_map.blend para ajustes à mão.

A cidade é original: Docas ao sul, oito setores da superfície num anel e o
Core de AURORA num planalto cercado de água no centro. Direção de arte: cidade
industrial, materiais foscos, luz de sódio nas ruas e fluorescente nas fachadas;
o único branco frio é o de AURORA.

A rede de serviço (valas de cabos) liga os setores na ordem em que um abre o
outro. As luzes de sinalização dos marcos não acendem no render: o jogo as
desenha por cima, conforme o progresso.
"""

import argparse
import json
import math
import random
import sys
import time
from itertools import pairwise
from pathlib import Path

import bmesh
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

# ------------------------------------------------------------------ layout
CORE_C = Vector((0.0, 6.0, 0.0))
RING_RX, RING_RY, ROAD_W = 50.0, 38.0, 4.5
PLATEAU_R, MOAT_R, PLATEAU_H = 27.0, 32.0, 2.5
FACILITY_RING, FACILITY_R = 18.0, 4.5
SPIRE_R = 8.0

# (id, ângulo no anel em graus, raio do setor). A rota segue a ordem da lista.
SURFACE = [
    ("vila-variaveis", 270, 13),
    ("vale-condicoes", 315, 13),
    ("ninho-listas", 0, 14),
    ("montanha-loops", 45, 15),
    ("floresta-funcoes", 90, 14),
    ("cripta-dicionarios", 135, 13),
    ("fortaleza-oop", 180, 15),
    ("bunker-excecoes", 225, 13),
]
# Instalações do Core em volta da torre de AURORA (o Oráculo fica no centro).
# Nenhuma fica atrás da torre, para a câmera ver todas.
CORE = [
    ("refinaria-dados", 255),
    ("sala-comando-visual", 285),
    ("laboratorio-neural", 345),
    ("nucleo-sintetico", 15),
    ("camara-probabilidades", 60),
    ("cronograma-temporal", 120),
    ("sintetizador-linguagem", 180),
]
ORACLE = "oraculo-generativo"
BRIDGES = (45, 135, 225, 315)

# Rede de serviço: vala de cabos por fora do anel viário, nós dos setores na rua
# de acesso de cada um e dois anéis de cabos no planalto do Core.
NET_OFF = ROAD_W / 2 + 1.8
NODE_OFF = 7.0
CORE_NET_R = 13.0
SPIRE_NET_R = 8.6
ORACLE_NODE_DEG = 270  # nó da torre: na frente dela, virado para a câmera
LEAD_FROM = "bunker-excecoes"  # os relatórios do Bunker apontam para AURORA

CAMERA_ELEVATION = 42.0  # graus acima do horizonte
CAMERA_AZIMUTH = 0.0  # 0 = olhando do sul para o norte
CAMERA_TARGET = (0.0, 14.0, 0.0)
ORTHO_SCALE = 216.0

# Cores de luz (RGB linear). Paleta contida: sódio nas ruas, incandescente e
# fluorescente nas janelas e um branco frio reservado para AURORA.
SODIUM = (1.0, 0.5, 0.17)
WARM = (1.0, 0.68, 0.4)
FLUOR = (0.8, 0.88, 0.8)
AURORA_WHITE = (0.74, 0.85, 1.0)
MOON = (0.66, 0.7, 0.78)


def coast_y(x):
    """Linha do cais: a terra fica acima (norte) desta curva."""
    return -58.0 + 6.0 * min(abs(x) / 110.0, 1.4) ** 2


def ring_point(deg):
    """Ponto do anel viário e a normal para fora nesse ângulo."""
    a = math.radians(deg)
    p = CORE_C + Vector((RING_RX * math.cos(a), RING_RY * math.sin(a), 0.0))
    n = Vector((math.cos(a) / RING_RX, math.sin(a) / RING_RY, 0.0)).normalized()
    return p, n


def net_point(deg):
    """Ponto da vala de cabos que corre por fora do anel viário."""
    a = math.radians(deg)
    return CORE_C + Vector(
        ((RING_RX + NET_OFF) * math.cos(a), (RING_RY + NET_OFF) * math.sin(a), 0.0)
    )


def core_point(deg, r):
    a = math.radians(deg)
    return CORE_C + Vector((r * math.cos(a), r * math.sin(a), 0.0))


def surface_node(deg):
    """Nó de um setor da superfície: na rua de acesso, logo depois da vala."""
    p, n = ring_point(deg)
    return p + n * NODE_OFF


def ground_z(p):
    """Altura do chão sob um ponto: planalto do Core, ponte ou cidade."""
    r = (Vector((p.x, p.y, 0.0)) - CORE_C).length
    if r < PLATEAU_R:
        return PLATEAU_H + 0.02
    if r < MOAT_R + 1.7:
        return 0.47  # tabuleiro das pontes
    return 0.08


def arc(fn, d0, d1, step=2.0):
    """Pontos de fn(grau) de d0 até d1 (d1 > d0), incluindo as pontas."""
    k = max(1, math.ceil((d1 - d0) / step))
    return [fn(d0 + (d1 - d0) * i / k) for i in range(k + 1)]


def resample(points, step=1.2):
    """Pontos a cada `step` unidades ao longo da linha, mantendo os vértices."""
    out = [points[0]]
    for a, b in pairwise(points):
        k = max(1, math.ceil((b - a).length / step))
        out += [a.lerp(b, i / k) for i in range(1, k + 1)]
    return out


def network_links():
    """Ligações da rede: (de, para, tipo, pontos no chão).

    "dependency": o marco do setor `de` abre o setor `para`, como em
    client/src/lib/progression/plans.ts. "lead": pista narrativa, sem abrir nada.
    """
    links = []
    for (a, da, _), (b, db, _) in pairwise(SURFACE):
        d1 = da + (db - da) % 360
        pts = [surface_node(da)] + arc(net_point, da, d1) + [surface_node(db)]
        links.append((a, b, "dependency", pts))
    for (a, da), (b, db) in pairwise(CORE):
        d1 = da + (db - da) % 360
        links.append(
            (a, b, "dependency", arc(lambda d: core_point(d, CORE_NET_R), da, d1))
        )
    last, dl = CORE[-1]
    pts = [core_point(dl, CORE_NET_R)] + arc(
        lambda d: core_point(d, SPIRE_NET_R), dl, ORACLE_NODE_DEG
    )
    links.append((last, ORACLE, "dependency", pts))
    deg = {d: g for d, g, _ in SURFACE}[LEAD_FROM]
    a = math.radians(deg)
    inward = Vector((math.cos(a), math.sin(a), 0.0))
    pts = [
        surface_node(deg),
        ring_point(deg)[0],
        CORE_C + inward * (PLATEAU_R - 1.5),
        core_point(deg, SPIRE_NET_R),
    ]
    links.append((LEAD_FROM, ORACLE, "lead", pts))
    return links


# ------------------------------------------------------------------ args
def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--width", type=int, default=1920)
    ap.add_argument("--height", type=int, default=1080)
    ap.add_argument("--samples", type=int, default=64)
    ap.add_argument(
        "--fog",
        type=float,
        default=0.0,
        help="densidade da neblina volumétrica; 0 desliga",
    )
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--only", default="lit,dark,id", help="camadas a renderizar")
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
    density=0.38,
    strength=6.0,
    palette=(WARM, SODIUM, FLUOR),
    life=0.025,
    floor_h=1.1,
    col_w=0.9,
    zband=(0.38, 0.82),
    hband=(0.28, 0.78),
    lightable=True,
):
    """Fachada com grade de janelas em coordenadas de mundo.

    Uma fração `density` das janelas acende quando LIGHTS = 1; uma fração `life`
    fica sempre acesa, fluorescente e fraca, para a cidade bloqueada não sumir.
    """
    mat, k, bsdf = new_mat(name, base, 0.82, 0.05)
    geo = k.node("ShaderNodeNewGeometry")
    p = k.xyz(geo.outputs["Position"])
    nrm = k.xyz(geo.outputs["Normal"])
    wall = k.math("LESS_THAN", k.math("ABSOLUTE", nrm["Z"]), 0.5)
    roof = tuple(min(1.0, c * 1.9 + 0.012) for c in base)
    k.feed(
        bsdf.inputs["Base Color"],
        k.vmath("ADD", roof, k.vscale(tuple(b - r for b, r in zip(base, roof)), wall)),
    )
    fz = k.math("FRACT", k.math("DIVIDE", p["Z"], floor_h))
    bz = k.math(
        "MULTIPLY",
        k.math("GREATER_THAN", fz, zband[0]),
        k.math("LESS_THAN", fz, zband[1]),
    )
    fh = k.math("FRACT", k.math("DIVIDE", k.math("ADD", p["X"], p["Y"]), col_w))
    bh = k.math(
        "MULTIPLY",
        k.math("GREATER_THAN", fh, hband[0]),
        k.math("LESS_THAN", fh, hband[1]),
    )
    window = k.math("MULTIPLY", wall, k.math("MULTIPLY", bz, bh))

    cell = k.vmath(
        "FLOOR", k.vmath("DIVIDE", geo.outputs["Position"], (col_w, col_w, floor_h))
    )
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

    emission = k.vscale(
        FLUOR,
        k.math(
            "MULTIPLY", window, k.math("GREATER_THAN", wn.outputs["Value"], 1.0 - life)
        ),
    )
    if lightable:
        on = k.math("GREATER_THAN", wn.outputs["Value"], 1.0 - density)
        warm = k.math("MULTIPLY", k.math("MULTIPLY", window, on), k.lights())
        # Variação de brilho por janela, para não ficar uniforme.
        warm = k.math("MULTIPLY", warm, k.math("ADD", 0.45, wn2.outputs["Value"]))
        emission = k.vmath(
            "ADD",
            k.vscale(ramp.outputs["Color"], k.math("MULTIPLY", warm, strength)),
            k.vscale(emission, 0.6),
        )
    else:
        emission = k.vscale(emission, 0.6)
    k.feed(bsdf.inputs["Emission Color"], emission)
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


def wet_mat(name, base, rough_lo, rough_hi, scale=0.05, metal=0.0):
    """Chão molhado: poças com rugosidade baixa refletem as luzes."""
    mat, k, bsdf = new_mat(name, base, rough_hi, metal)
    geo = k.node("ShaderNodeNewGeometry")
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
    return mat


def water_mat():
    mat, k, bsdf = new_mat("water", (0.008, 0.011, 0.011), 0.08)
    bsdf.inputs["IOR"].default_value = 1.33
    geo = k.node("ShaderNodeNewGeometry")
    noise = k.node("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 0.9
    noise.inputs["Detail"].default_value = 4.0
    k.feed(
        noise.inputs["Vector"],
        k.vmath("MULTIPLY", geo.outputs["Position"], (1.0, 3.0, 1.0)),
    )
    bump = k.node("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.18
    k.l.new(noise.outputs["Fac"], bump.inputs["Height"])
    k.l.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


class Materials:
    """Tudo fosco e dessaturado: concreto, aço oxidado e tinta industrial gasta."""

    def __init__(self):
        self.facade = facade_mat("facade", (0.052, 0.05, 0.047), density=0.3)
        self.facade_tall = facade_mat(
            "facade_tall",
            (0.046, 0.047, 0.05),
            density=0.38,
            palette=(WARM, FLUOR, SODIUM),
        )
        self.facade_dead = facade_mat(
            "facade_dead", (0.04, 0.04, 0.039), lightable=False, life=0.012
        )
        # Galpões e fábricas: janelas largas numa faixa alta.
        self.facade_ind = facade_mat(
            "facade_ind",
            (0.056, 0.052, 0.046),
            density=0.24,
            strength=4.5,
            palette=(SODIUM, WARM, FLUOR),
            floor_h=3.0,
            col_w=1.8,
            zband=(0.55, 0.85),
            hband=(0.12, 0.88),
            life=0.01,
        )
        # Oficinas modulares: portões de enrolar iluminados por dentro.
        self.workshop = facade_mat(
            "workshop",
            (0.06, 0.057, 0.05),
            density=0.55,
            strength=3.5,
            palette=(FLUOR, WARM, FLUOR),
            floor_h=3.6,
            col_w=2.5,
            zband=(0.04, 0.55),
            hband=(0.2, 0.8),
            life=0.0,
        )
        # Estantes do armazém vertical: muitas luzes pequenas.
        self.rack = facade_mat(
            "rack",
            (0.03, 0.032, 0.033),
            density=0.5,
            strength=4.0,
            palette=(FLUOR, FLUOR, WARM),
            floor_h=0.7,
            col_w=0.5,
            zband=(0.0, 0.2),
            hband=(0.1, 0.65),
            life=0.0,
        )
        self.concrete = new_mat("concrete", (0.062, 0.06, 0.056), 0.88)[0]
        self.stone = new_mat("stone", (0.06, 0.056, 0.051), 0.92)[0]
        self.metal = new_mat("metal", (0.07, 0.07, 0.068), 0.6, 0.45)[0]
        self.wire = new_mat("wire", (0.02, 0.02, 0.02), 0.7, 0.3)[0]
        self.trench = new_mat("trench", (0.022, 0.022, 0.021), 0.7, 0.2)[0]
        self.rust = new_mat("rust", (0.11, 0.05, 0.03), 0.85, 0.25)[0]
        self.shed = new_mat("shed", (0.072, 0.07, 0.065), 0.72, 0.3)[0]
        self.earth = new_mat("earth", (0.036, 0.034, 0.028), 0.95)[0]
        self.core_metal = new_mat("core_metal", (0.034, 0.036, 0.04), 0.5, 0.55)[0]
        self.crane = new_mat("crane", (0.24, 0.15, 0.045), 0.7, 0.3)[0]
        self.barrier = new_mat("barrier", (0.3, 0.28, 0.25), 0.7)[0]
        self.hull = new_mat("hull", (0.05, 0.034, 0.028), 0.7, 0.25)[0]
        self.rock = new_mat("rock", (0.04, 0.039, 0.037), 0.95)[0]
        self.cap = new_mat("beacon_cap", (0.05, 0.025, 0.02), 0.6)[0]
        self.containers = [
            new_mat("box_rust", (0.13, 0.055, 0.032), 0.75, 0.25)[0],
            new_mat("box_olive", (0.07, 0.075, 0.042), 0.75, 0.25)[0],
            new_mat("box_ochre", (0.19, 0.12, 0.045), 0.75, 0.25)[0],
            new_mat("box_slate", (0.06, 0.064, 0.068), 0.75, 0.25)[0],
            new_mat("box_steel", (0.045, 0.055, 0.065), 0.75, 0.25)[0],
        ]
        self.ground = wet_mat("ground", (0.03, 0.03, 0.029), 0.4, 0.85)
        self.road = wet_mat("road", (0.014, 0.014, 0.014), 0.18, 0.6, scale=0.12)
        self.plaza = wet_mat("plaza", (0.036, 0.035, 0.033), 0.6, 0.9, scale=0.2)
        self.water = water_mat()
        self.lamp_sodium = lamp_mat("lamp_sodium", SODIUM, 22.0)
        self.lamp_warm = lamp_mat("lamp_warm", WARM, 18.0)
        self.lamp_fluor = lamp_mat("lamp_fluor", FLUOR, 5.0)
        # Vidro de telhado e frestas: luz interna, fraca e quente.
        self.skylight = lamp_mat("skylight", WARM, 2.2)
        self.screen = lamp_mat("screen", FLUOR, 5.0, off=0.04)
        self.aurora = glow_mat("aurora", AURORA_WHITE, 4.5)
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


def mk_ellipse_road(segs=192):
    bm = bmesh.new()
    inner, outer = [], []
    for i in range(segs):
        a = 2 * math.pi * i / segs
        c, s = math.cos(a), math.sin(a)
        inner.append(
            bm.verts.new(
                (
                    CORE_C.x + (RING_RX - ROAD_W / 2) * c,
                    CORE_C.y + (RING_RY - ROAD_W / 2) * s,
                    0.04,
                )
            )
        )
        outer.append(
            bm.verts.new(
                (
                    CORE_C.x + (RING_RX + ROAD_W / 2) * c,
                    CORE_C.y + (RING_RY + ROAD_W / 2) * s,
                    0.04,
                )
            )
        )
    for i in range(segs):
        j = (i + 1) % segs
        bm.faces.new((inner[i], outer[i], outer[j], inner[j]))
    return finish(bm, "ring_road")


def mk_land(x0=-170.0, x1=170.0, y_top=170.0, depth=4.0, segs=170):
    """Terra firme até a linha do cais, com muralha descendo até o mar."""
    bm = bmesh.new()
    xs = [x0 + (x1 - x0) * i / segs for i in range(segs + 1)]
    top = [bm.verts.new((x, y_top, 0.0)) for x in xs]
    edge = [bm.verts.new((x, coast_y(x), 0.0)) for x in xs]
    low = [bm.verts.new((x, coast_y(x), -depth)) for x in xs]
    for i in range(segs):
        bm.faces.new((edge[i], edge[i + 1], top[i + 1], top[i]))
        bm.faces.new((low[i], low[i + 1], edge[i + 1], edge[i]))
    return finish(bm, "land")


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


def mk_ribbon(name, points, width, lift=0.03):
    """Faixa achatada ao longo de uma linha, seguindo a altura do chão."""
    bm = bmesh.new()
    left, right = [], []
    for i, p in enumerate(points):
        a, b = points[max(i - 1, 0)], points[min(i + 1, len(points) - 1)]
        t = Vector((b.x - a.x, b.y - a.y, 0.0)).normalized()
        s = Vector((-t.y, t.x, 0.0)) * (width / 2)
        z = ground_z(p) + lift
        left.append(bm.verts.new((p.x + s.x, p.y + s.y, z)))
        right.append(bm.verts.new((p.x - s.x, p.y - s.y, z)))
    for i in range(len(points) - 1):
        bm.faces.new((left[i], right[i], right[i + 1], left[i + 1]))
    return finish(bm, name)


# ------------------------------------------------------------------ scene state
class City:
    def __init__(self, seed):
        self.scene = bpy.context.scene
        self.rng = random.Random(seed)
        self.m = Materials()
        self.cube = mk_cube()
        self.cyl = mk_cyl("cyl", 28)
        self.cyl8 = mk_cyl("cyl8", 8)
        self.pyramid = mk_cyl("pylon", 4, 0.5, 0.12)
        self.frustum = mk_cyl("frustum", 32, 0.5, 0.32)
        self.spire_top = mk_cyl("spire_top", 32, 0.5, 0.17)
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
        self.signals = []  # (setor, tipo, ponto) das luzes de sinalização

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
    def free(self, x, y, rad, gap=0.9):
        if y - rad < coast_y(x) + 1.5:
            return False
        if (Vector((x, y, 0)) - CORE_C).length < MOAT_R + rad + 2.0:
            return False
        dx, dy = (x - CORE_C.x) / RING_RX, (y - CORE_C.y) / RING_RY
        rho = math.hypot(dx, dy)
        if rho > 0:
            px, py = CORE_C.x + (x - CORE_C.x) / rho, CORE_C.y + (y - CORE_C.y) / rho
            # Anel viário e a vala de cabos que corre do lado de fora dele.
            if math.hypot(x - px, y - py) < ROAD_W / 2 + rad + 2.9:
                return False
        for a, b, hw in self.segments:
            if seg_dist(x, y, a, b) < hw + rad + 1.0:
                return False
        for ox, oy, orad in self.occupied:
            if math.hypot(x - ox, y - oy) < orad + rad + gap:
                return False
        return True

    def claim(self, x, y, rad):
        self.occupied.append((x, y, rad))


def seg_dist(x, y, a, b):
    ax, ay = a
    bx, by = b
    vx, vy = bx - ax, by - ay
    t = max(0.0, min(1.0, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy or 1.0)))
    return math.hypot(x - (ax + t * vx), y - (ay + t * vy))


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


# ------------------------------------------------------------------ base da cidade
def build_ground(city):
    m = city.m
    city.add(mk_land(), (0, 0, 0), mat=m.ground)
    sea = bpy.data.meshes.new("sea")
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=1.0)
    bm.to_mesh(sea)
    bm.free()
    sea.materials.append(None)
    city.add(sea, (0, -120, -1.2), (420, 260, 1), m.water)

    city.add(mk_ellipse_road(), (0, 0, 0), mat=m.road)
    # Canal em volta do Core e o planalto de AURORA
    city.add(mk_annulus("moat", PLATEAU_R - 0.5, MOAT_R, 0.03), CORE_C, mat=m.water)
    city.add(
        mk_annulus("moat_edge", MOAT_R, MOAT_R + 1.2, 0.06), CORE_C, mat=m.concrete
    )
    city.cylinder(CORE_C.x, CORE_C.y, 0, PLATEAU_R, PLATEAU_H, m.concrete)
    city.add(
        mk_annulus("plaza", 0, PLATEAU_R - 1.0, PLATEAU_H + 0.02), CORE_C, mat=m.plaza
    )
    # Mureta de contenção na borda do planalto
    city.add(
        mk_annulus("coping", PLATEAU_R - 1.0, PLATEAU_R + 0.05, PLATEAU_H + 0.5),
        CORE_C,
        mat=m.core_metal,
    )

    # Pontes do anel viário até o planalto, travadas por portões
    for deg in BRIDGES:
        a = math.radians(deg)
        inner = CORE_C + Vector((math.cos(a), math.sin(a), 0)) * (PLATEAU_R - 1.5)
        outer, _ = ring_point(deg)
        mid = (inner + outer) / 2
        length = (outer - inner).length
        city.box(mid.x, mid.y, 0.0, length, 4.2, 0.35, m.road, rz=a)
        city.box(mid.x, mid.y, 0.35, length, 4.6, 0.12, m.concrete, rz=a)
        city.segments.append(((inner.x, inner.y), (outer.x, outer.y), 2.4))
        gate = CORE_C + Vector((math.cos(a), math.sin(a), 0)) * (MOAT_R + 1.0)
        side = Vector((-math.sin(a), math.cos(a), 0)) * 2.8
        # Portão de AURORA: as luzes de bloqueio ficam vermelhas até o fim.
        for g in (gate + side, gate - side):
            city.box(g.x, g.y, 0, 1.0, 1.0, 4.2, m.metal, rz=a)
            city.beacon(g.x, g.y, 4.5, signal=ORACLE)
        city.box(gate.x, gate.y, 3.9, 0.5, 6.6, 0.5, m.metal, rz=a)
        # Postes da ponte
        for t in (0.3, 0.7):
            p = inner + (outer - inner) * t
            for s in (side * 0.9, -side * 0.9):
                q = p + s
                city.box(q.x, q.y, 0.45, 0.4, 0.4, 0.4, m.lamp_sodium)

    # Luz da lua e céu
    sun = bpy.data.lights.new("moon", "SUN")
    sun.energy = 1.5
    sun.color = MOON
    sun.angle = math.radians(3.0)
    moon = bpy.data.objects.new("moon", sun)
    city.scene.collection.objects.link(moon)
    moon.rotation_euler = (math.radians(55), 0, math.radians(-35))


def power_line(city, a, n, steps, side, district_of):
    """Linha de transmissão ao longo de uma avenida: torres e dois cabos."""
    m = city.m
    perp = Vector((-n.y, n.x, 0.0))
    rz = math.atan2(n.y, n.x)
    towers = []
    t = 5.0
    while t < steps - 3:
        p = a + n * t + perp * side
        did = district_of(p.x, p.y)
        if city.free(p.x, p.y, 0.9, gap=0.3):
            city.add(
                city.pyramid,
                (p.x, p.y, 0),
                (1.7, 1.7, 9.0),
                m.metal,
                did,
                (0, 0, rz + math.pi / 4),
            )
            city.box(p.x, p.y, 8.0, 0.3, 3.4, 0.3, m.metal, did, rz)
            city.claim(p.x, p.y, 1.0)
            towers.append((p, did))
        else:
            towers.append(None)
        t += 13.0
    up = Vector((0.0, 0.0, 8.2))
    for here, there in pairwise(towers):
        if here and there:
            for o in (-1.5, 1.5):
                city.rod(
                    here[0] + perp * o + up, there[0] + perp * o + up, 0.05, m.wire
                )


def build_boulevards(city, centers, district_of):
    """Avenidas radiais entre setores vizinhos; metade leva uma linha de energia."""
    angles = [deg for _, deg, _ in SURFACE]
    for i, deg in enumerate(angles):
        nxt = angles[(i + 1) % len(angles)]
        mid = (deg + ((nxt - deg) % 360) / 2) % 360
        p, n = ring_point(mid)
        a = p + n * (ROAD_W / 2)
        # Corta a avenida no cais
        steps = 0
        while (
            steps < 70
            and (a + n * (steps + 1)).y > coast_y((a + n * (steps + 1)).x) + 0.5
        ):
            steps += 1
        b = a + n * steps
        mid_pt = (a + b) / 2
        city.box(
            mid_pt.x,
            mid_pt.y,
            0.03,
            (b - a).length,
            3.6,
            0.05,
            city.m.road,
            None,
            math.atan2(n.y, n.x),
        )
        city.segments.append(((a.x, a.y), (b.x, b.y), 1.8))
        side = Vector((-n.y, n.x, 0)) * 2.6
        t = 6.0
        while t < steps - 2:
            q = a + n * t + side * (1 if int(t) % 2 else -1)
            city.streetlamp(q.x, q.y, district_of(q.x, q.y), energy=480.0)
            city.claim(q.x, q.y, 0.6)
            t += 9.0
        if i % 2 == 0:
            power_line(city, a, n, steps, 4.4, district_of)


def build_pads(city, centers):
    """Pátio de concreto sob cada setor, para cada região ter chão próprio."""
    for did, (c, r) in centers.items():
        if did == "vila-variaveis":
            continue  # o Terminal Alpha fica no cais
        city.add(
            mk_annulus("pad", 0.0, r + 1.5, 0.02, segs=64),
            (c.x, c.y, 0),
            mat=city.m.plaza,
            did=did,
        )


def build_ring_streetlamps(city, district_of):
    n = 34
    for i in range(n):
        a = 2 * math.pi * (i + 0.5) / n
        x = CORE_C.x + (RING_RX + ROAD_W / 2 + 0.8) * math.cos(a)
        y = CORE_C.y + (RING_RY + ROAD_W / 2 + 0.8) * math.sin(a)
        if y < coast_y(x) + 1:
            continue
        city.streetlamp(x, y, district_of(x, y))
        city.claim(x, y, 0.6)
    # Luzes do cais ao longo da costa
    x = -118.0
    while x < 118.0:
        y = coast_y(x) + 0.8
        if city.free(x, y + 1.5, 0.3, gap=0.2):
            did = district_of(x, y)
            city.box(x, y, 0, 0.5, 0.5, 0.6, city.m.lamp_sodium, did)
            city.light((x, y - 1.0, 2.0), SODIUM, 240, did, cutoff=10)
        x += 7.0


def build_network(city):
    """Valas de cabos: o traçado físico da rede de serviço, desenhado no chão."""
    m = city.m
    loop = arc(net_point, 0.0, 360.0, step=1.5)
    city.add(mk_ribbon("trench", loop, 0.9), (0, 0, 0), mat=m.trench)
    for did, deg, _ in SURFACE:
        node = surface_node(deg)
        city.add(
            mk_ribbon("trench", [net_point(deg), node], 0.9), (0, 0, 0), mat=m.trench
        )
        # Caixa de junção ao lado do nó, fora da pista
        _, n = ring_point(deg)
        q = node + Vector((-n.y, n.x, 0.0)) * 2.6
        city.box(q.x, q.y, 0.0, 1.0, 0.7, 1.3, m.metal, did, math.atan2(n.y, n.x))
        city.claim(q.x, q.y, 0.8)
    # Calhas de cabos no planalto do Core
    for r in (CORE_NET_R, SPIRE_NET_R):
        ring = arc(lambda d, r=r: core_point(d, r), 0.0, 360.0, step=3.0)
        city.add(mk_ribbon("tray", ring, 0.7), (0, 0, 0), mat=m.trench)
    for did, deg in CORE:
        spoke = [core_point(deg, CORE_NET_R), core_point(deg, FACILITY_RING - 3.0)]
        city.add(mk_ribbon("tray", spoke, 0.6), (0, 0, 0), mat=m.trench)
    _, last_deg = CORE[-1]
    spoke = [core_point(last_deg, CORE_NET_R), core_point(last_deg, SPIRE_NET_R)]
    city.add(mk_ribbon("tray", spoke, 0.7), (0, 0, 0), mat=m.trench)
    for _, _, kind, pts in network_links():
        if kind == "lead":
            city.add(
                mk_ribbon("trench", resample(pts, 1.0), 0.8), (0, 0, 0), mat=m.trench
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


def crane(city, x, y, did, h=13.0, reach=16.0):
    m = city.m
    for lx in (-2.2, 2.2):
        for ly in (-1.5, 2.5):
            city.box(x + lx, y + ly, 0, 0.6, 0.6, h, m.crane, did)
    city.box(x, y + 0.5, h, 5.6, 1.0, 1.0, m.crane, did)
    city.box(x, y + 0.5 - reach / 2 + 3, h + 1.0, 1.4, reach + 6, 1.0, m.crane, did)
    city.box(x, y + 1.6, h + 2.0, 2.0, 2.4, 1.6, m.facade, did)
    city.box(x, y + 0.5 - reach + 0.6, h + 0.6, 0.8, 0.8, 0.4, m.lamp_sodium, did)
    city.light((x, y + 0.5 - reach + 0.6, h - 0.5), SODIUM, 800, did, cutoff=24)
    city.beacon(x, y + 0.5 - reach + 0.6, h + 2.3, did)
    city.claim(x, y + 0.5, 3.6)


def lm_terminal_alpha(city, f, did, rng):
    """Estação de comunicação das Docas: mastro de transmissão, terminal de
    cargas e o pátio dos portões D-01 a D-06."""
    m = city.m
    c = f.c
    cy = coast_y(c.x)
    # Terminal de cargas e torre de controle do porto
    city.box(c.x - 3, cy + 9, 0, 14, 6, 4.2, m.facade_ind, did)
    city.box(c.x - 5, cy + 9, 4.2, 6, 4, 1.4, m.metal, did)
    for k in range(3):
        city.box(c.x - 8.5 + k * 2.2, cy + 10.6, 4.2, 1.2, 1.2, 0.8, m.metal, did)
    tx, ty = c.x + 7.0, cy + 9.5
    city.box(tx, ty, 0, 2.6, 2.6, 10.0, m.facade_tall, did)
    city.box(tx, ty, 10.0, 4.0, 4.0, 1.8, m.facade, did)
    city.box(tx, ty, 11.8, 4.6, 4.6, 0.3, m.metal, did)
    dish(city, Vector((tx + 1.2, ty - 0.8, 12.6)), 0.9, 200, 65, did)
    city.claim(c.x - 3, cy + 9, 7.6)
    city.claim(tx, ty, 2.6)
    # Mastro de transmissão: a voz das Docas na rede da cidade
    mx, my = c.x - 15.0, cy + 10.5
    top = lattice_mast(city, mx, my, 0.0, 24.0, 3.4, 0.7, did)
    dish(city, Vector((mx + 1.2, my - 0.9, 14.5)), 1.6, 200, 70, did)
    dish(city, Vector((mx - 1.0, my + 0.6, 18.5)), 1.2, 30, 75, did)
    city.cylinder(mx, my, top.z, 0.08, 3.0, m.metal, did, city.cyl8)
    city.beacon(mx, my, top.z + 3.2, did, signal=did)
    city.claim(mx, my, 2.8)
    for k in range(3):
        y0 = my - 1.8 + k * 1.8
        city.box(mx + 3.2, y0, 0, 1.0, 1.2, 1.6, m.metal, did)
        city.box(mx + 2.68, y0, 0.95, 0.04, 0.7, 0.14, m.lamp_fluor, did)
    city.light((mx + 2.0, my - 3.0, 6.0), FLUOR, 650, did, cutoff=16)
    # Pátio dos portões, na saída para a cidade
    gy = cy + 16.0
    city.box(c.x - 2, gy, 4.0, 15.4, 4.4, 0.3, m.metal, did)
    for px in (c.x - 9.5, c.x + 5.5):
        for py in (gy - 1.9, gy + 1.9):
            city.box(px, py, 0, 0.3, 0.3, 4.0, m.metal, did)
    for k in range(6):
        gx = c.x - 8.5 + k * 2.6
        city.box(gx, gy + 0.6, 0, 0.8, 1.2, 1.9, m.facade, did)
        city.box(gx + 1.25, gy - 0.4, 1.0, 1.7, 0.14, 0.14, m.barrier, did)
    city.light((c.x - 2, gy, 3.5), SODIUM, 1300, did, cutoff=14)
    city.claim(c.x - 2, gy, 8.5)
    # Guindastes e cais
    for dx in (-8.0, 5.0):
        crane(city, c.x + dx, cy + 1.2, did)
    for dx in (-17.0, 16.0):
        city.box(c.x + dx, cy - 9, -1.2, 4.0, 18.0, 1.5, m.concrete, did)
        for t in range(3):
            city.box(
                c.x + dx + 1.6, cy - 3 - t * 6, 0.3, 0.4, 0.4, 0.35, m.lamp_sodium, did
            )
    # Navio atracado
    sx, sy = c.x - 1.5, cy - 13.0
    city.box(sx, sy, -1.2, 25, 6.4, 3.0, m.hull, did)
    city.box(sx + 10, sy, 1.8, 4.0, 5.0, 4.5, m.facade, did)
    for i in range(6):
        for j in range(2):
            if rng.random() < 0.8:
                city.box(
                    sx - 9 + i * 3.1,
                    sy - 1.3 + j * 2.6,
                    1.8,
                    2.8,
                    2.4,
                    2.4,
                    rng.choice(m.containers),
                    did,
                )
    city.light((sx + 10, sy - 3, 6.0), WARM, 650, did, cutoff=20)
    # Contêineres no cais
    for i in range(4):
        for s in range(rng.randint(1, 3)):
            city.box(
                c.x + 14,
                cy + 4 + i * 2.8,
                s * 2.5,
                6.0,
                2.4,
                2.5,
                rng.choice(m.containers),
                did,
            )
    city.claim(c.x + 14, cy + 8, 5.0)
    city.streetlamp(c.x - 20, cy + 3, did)
    city.streetlamp(c.x + 9.0, cy + 16.5, did)
    return Vector((mx, my, top.z + 4.0))


def lm_routing(city, f, did, rng):
    """Central de distribuição: torre de comutação no meio da rotatória, cabos em
    leque até os postes e cancelas nas três saídas."""
    m = city.m
    c = f.c
    city.add(mk_annulus("roundabout", 4.6, 8.2, 0.05), (c.x, c.y, 0), mat=m.road)
    city.cylinder(c.x, c.y, 0, 4.6, 0.4, m.concrete, did)
    for deg in (180, 60, 300):  # 180 = entrada, virada para o anel
        r = math.radians(deg)
        a = f.at(8.0 * math.cos(r), 8.0 * math.sin(r))
        b = f.at(15.0 * math.cos(r), 15.0 * math.sin(r))
        mid = (a + b) / 2
        ang = math.atan2(b.y - a.y, b.x - a.x)
        city.box(mid.x, mid.y, 0.05, 7.0, 3.6, 0.05, m.road, did, ang)
        city.segments.append(((a.x, a.y), (b.x, b.y), 1.8))
        g = f.at(10.5 * math.cos(r), 10.5 * math.sin(r))
        side = Vector((-math.sin(ang), math.cos(ang), 0.0))
        booth = g + side * 2.6
        city.box(booth.x, booth.y, 0, 1.0, 1.2, 1.9, m.facade, did, ang)
        arm = g + side * 0.4
        city.box(arm.x, arm.y, 1.0, 0.16, 3.4, 0.16, m.barrier, did, ang)
    # Torre de comutação
    top = lattice_mast(city, c.x, c.y, 0.4, 22.0, 3.6, 1.0, did)
    for z, half in ((13.5, 3.2), (17.5, 2.4)):
        city.box(c.x, c.y, z, 0.35, 2 * half, 0.35, m.metal, did, f.rz)
        city.box(c.x, c.y, z, 2 * half, 0.35, 0.35, m.metal, did, f.rz)
    city.cylinder(c.x, c.y, top.z, 0.08, 2.5, m.metal, did, city.cyl8)
    city.beacon(c.x, c.y, top.z + 2.7, did, signal=did)
    # Postes de distribuição e o leque de cabos
    for deg in (0, 100, 140, 220, 260, 330):
        r = math.radians(deg)
        d = f.u * math.cos(r) + f.v * math.sin(r)
        perp = Vector((-d.y, d.x, 0.0))
        pole = c + d * 12.5
        city.cylinder(pole.x, pole.y, 0, 0.2, 9.0, m.metal, did, city.cyl8)
        city.box(
            pole.x, pole.y, 8.8, 0.25, 2.4, 0.25, m.metal, did, math.atan2(d.y, d.x)
        )
        for o in (-0.9, 0.9):
            city.rod(
                c + d * 1.2 + perp * o + Vector((0, 0, 13.5)),
                pole + perp * o + Vector((0, 0, 9.0)),
                0.05,
                m.wire,
                did,
            )
    # Armários de relés em volta da ilha
    for k in range(6):
        r = math.radians(30 + 60 * k)
        p = c + (f.u * math.cos(r) + f.v * math.sin(r)) * 3.7
        city.box(p.x, p.y, 0.4, 0.9, 0.9, 1.4, m.metal, did, f.rz + r)
        city.box(p.x, p.y, 1.2, 0.95, 0.2, 0.1, m.lamp_fluor, did, f.rz + r)
    city.light((c.x, c.y - 3, 9.0), SODIUM, 1700, did, cutoff=26)
    city.claim(c.x, c.y, 14.0)
    return Vector((c.x, c.y, top.z + 4.0))


def lm_list_nest(city, f, did, rng):
    """Complexo logístico: pátio de contêineres em fileiras, pórtico rolante,
    armazéns em serra e esteiras até a torre de transferência."""
    m = city.m
    c = f.c
    for row in range(5):
        color = m.containers[row % len(m.containers)]
        for col in range(3):
            du, dv = -7 + col * 7, -7.5 + row * 3.7
            for s in range(rng.randint(1, 4)):
                city.fbox(f, du, dv, s * 2.6, 6.0, 2.4, 2.6, color, did)
    # Pórtico rolante sobre o pátio
    h = 13.0
    for lu in (-11.0, 11.0):
        for lv in (-1.2, 1.2):
            city.fbox(f, lu, lv, 0, 0.8, 0.8, h, m.crane, did)
    city.fbox(f, 0, 0, h, 23.0, 2.6, 1.2, m.crane, did)
    city.fbox(f, 3, 0, h - 1.6, 2.4, 2.2, 1.6, m.facade, did)
    for lu in (-6.0, 6.0):
        p = f.at(lu, -1.5)
        city.light((p.x, p.y, h - 1.0), SODIUM, 1000, did, cutoff=24)
    p = f.at(-11, 0)
    city.beacon(p.x, p.y, h + 1.6, did, signal=did)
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
        city.add(city.cooling, (p.x, p.y, 0), (9.6, 9.6, 12.5), m.concrete, did)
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
    for dv in (-3.2, 3.2):
        city.rod(f.at(2.0, dv, 3.0), f.at(3.4, dv * 1.55, 3.0), 0.4, m.rust, did)
    p = f.at(-1.0, -11.5)
    chimney(city, p.x, p.y, 0.9, 24.0, did, signal=did)
    p = f.at(-9.0, 0.0)
    city.light((p.x, p.y, 6.0), SODIUM, 2000, did, cutoff=28)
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
            p = f.at(du - 1.3, dv + 1.3)
            city.cylinder(p.x, p.y, 3.6, 0.35, 1.0, m.metal, did, city.cyl8)
    city.fbox(f, 0, 0, 0, 4.6, 4.6, 17.0, m.rack, did)
    city.fbox(f, 0, 0, 17.0, 3.0, 3.0, 1.2, m.metal, did)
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
        slits = int(w // 2.2)
        for k in range(slits):
            dv = -w / 2 + (k + 0.5) * w / slits
            city.fbox(
                f, -w / 2 - 0.03, dv, z + 0.5, 0.06, 0.16, h - 1.0, m.skylight, did
            )
        z += h
    city.fbox(f, -7.55, 0, 0.0, 0.4, 2.6, 2.6, m.metal, did)
    for dv in (-2.0, 2.0):
        p = f.at(1.5, dv)
        city.cylinder(p.x, p.y, z, 0.45, 2.4, m.metal, did, city.cyl8)
    city.beacon(c.x, c.y, z + 0.4, did, signal=did)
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
            city.cylinder(p.x, p.y, 8.0, 2.2, 0.4, m.metal, did)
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
    # Rampa de acesso até a porta blindada
    city.fbox(f, -6.5, 0.0, 0.0, 8.0, 3.6, 0.09, m.road, did)
    for s in (-1, 1):
        city.fbox(f, -6.5, s * 2.1, 0.0, 8.0, 0.4, 1.3, m.concrete, did)
    city.fbox(f, -5.5, 0.0, 0.0, 0.6, 4.6, 3.2, m.concrete, did)
    city.fbox(f, -5.85, 0.0, 0.0, 0.2, 3.0, 2.6, m.metal, did)
    city.fbox(f, -5.95, 0.0, 2.75, 0.05, 3.2, 0.2, m.barrier, did)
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

# Altura dos prédios em volta de cada marco: (min, max)
HEIGHTS = {
    "vila-variaveis": (2.0, 6.0),
    "vale-condicoes": (3.0, 10.0),
    "ninho-listas": (2.0, 6.0),
    "montanha-loops": (3.0, 9.0),
    "floresta-funcoes": (4.0, 12.0),
    "cripta-dicionarios": (3.0, 8.0),
    "fortaleza-oop": (3.0, 8.0),
    "bunker-excecoes": (1.5, 4.0),
}
# Setores de porto e logística: mais galpões e tanques em volta.
PORT_DISTRICTS = {"vila-variaveis", "ninho-listas"}


# ------------------------------------------------------------------ Core
def spire_radius(z):
    """Raio da torre de AURORA na altura z acima do planalto."""
    if z <= 14.0:
        return 4.7 - 1.7 * (z - 3.0) / 11.0
    return 3.2 - 2.11 * (z - 14.0) / 18.0


def build_core(city):
    m = city.m
    base = PLATEAU_H
    cx, cy = CORE_C.x, CORE_C.y
    # Torre de AURORA: monólito escuro, nervuras e fendas de luz fria. É a única
    # coisa acesa na cidade antes da restauração.
    city.cylinder(cx, cy, base, 7.0, 3.0, m.core_metal, ORACLE)
    city.add(city.frustum, (cx, cy, base + 3.0), (9.4, 9.4, 11.0), m.core_metal, ORACLE)
    city.add(
        city.spire_top, (cx, cy, base + 14.0), (6.4, 6.4, 18.0), m.core_metal, ORACLE
    )
    for z in (5.0, 9.0, 13.0, 18.0, 23.0, 27.5):
        city.cylinder(cx, cy, base + z, spire_radius(z) + 0.05, 0.18, m.aurora, ORACLE)
    for k in range(8):
        a = 2 * math.pi * (k + 0.5) / 8
        d = Vector((math.cos(a), math.sin(a), 0.0))
        o = Vector((cx, cy, base))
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
        9000,
        ORACLE,
        cutoff=60,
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
    oracle_anchor = Vector((cx, cy, base + 41.0))

    anchors = {}
    for did, deg in CORE:
        a = math.radians(deg)
        x, y = cx + FACILITY_RING * math.cos(a), cy + FACILITY_RING * math.sin(a)
        top = FACILITY_BUILDERS[did](city, x, y, base, did, a)
        city.light(
            (x - 1.5 * math.cos(a), y - 1.5 * math.sin(a), base + 5.0),
            SODIUM,
            1100,
            did,
            cutoff=16,
        )
        anchors[did] = Vector((x, y, base + top + 2.5))
    anchors[ORACLE] = oracle_anchor
    return anchors


def facility_axes(x, y, a):
    """Origem da instalação, direção para fora do Core e tangente."""
    out = Vector((math.cos(a), math.sin(a), 0.0))
    return Vector((x, y, 0.0)), out, Vector((-out.y, out.x, 0.0))


def fac_refinery(city, x, y, z, did, a):
    """Colunas de destilação, esferas de armazenagem e a tocha."""
    m = city.m
    o, out, tan = facility_axes(x, y, a)
    for dt, dr, h, r in (
        (-2.0, -1.0, 9.0, 0.8),
        (0.0, 0.6, 12.0, 0.7),
        (2.0, -0.8, 7.5, 0.9),
    ):
        p = o + tan * dt + out * dr
        city.cylinder(p.x, p.y, z, r, h, m.metal, did)
        city.cylinder(p.x, p.y, z + h, r * 0.6, 0.6, m.metal, did, city.cyl8)
    for dt in (-1.6, 1.6):
        p = o + tan * dt + out * 2.8
        city.cylinder(p.x, p.y, z, 0.5, 1.0, m.metal, did, city.cyl8)
        city.add(city.sphere, (p.x, p.y, z + 2.0), (2.4, 2.4, 2.4), m.shed, did)
    lift = Vector((0, 0, z + 5.0))
    city.rod(
        o + tan * -2.0 + out * -1.0 + lift,
        o + tan * 2.0 + out * -0.8 + lift,
        0.25,
        m.rust,
        did,
    )
    p = o + tan * -3.4 + out * 1.8
    city.cylinder(p.x, p.y, z, 0.22, 14.0, m.metal, did, city.cyl8)
    city.beacon(p.x, p.y, z + 14.3, did, signal=did)
    return 14.0


def fac_visual(city, x, y, z, did, a):
    """Sala de controle: bloco baixo com a janela de painéis virada para a cidade."""
    m = city.m
    o, out, _ = facility_axes(x, y, a)
    city.box(x, y, z, 5.0, 7.0, 3.0, m.facade, did, a)
    p = o + out * 2.52
    city.box(p.x, p.y, z + 1.0, 0.06, 6.0, 1.3, m.screen, did, a)
    city.box(x, y, z + 3.0, 3.0, 4.0, 0.8, m.metal, did, a)
    city.cylinder(x, y, z + 3.8, 0.1, 4.0, m.metal, did, city.cyl8)
    city.beacon(x, y, z + 8.0, did, signal=did)
    return 6.0


def fac_neural(city, x, y, z, did, a):
    """Laboratório Neural: prédios de pesquisa, condensadores no telhado e exaustão."""
    m = city.m
    o, out, tan = facility_axes(x, y, a)
    city.box(x, y, z, 5.5, 6.5, 3.2, m.facade_ind, did, a)
    p = o + out * 1.0 + tan * -1.8
    city.box(p.x, p.y, z, 3.0, 3.0, 5.6, m.facade, did, a)
    city.cylinder(p.x, p.y, z + 5.6, 0.35, 3.5, m.metal, did, city.cyl8)
    city.beacon(p.x, p.y, z + 9.4, did, signal=did)
    for k in range(3):
        q = o + out * -1.4 + tan * (0.6 + k * 1.0)
        city.box(q.x, q.y, z + 3.2, 0.8, 0.8, 0.5, m.metal, did, a)
        city.cylinder(q.x, q.y, z + 3.7, 0.3, 0.06, m.wire, did, city.cyl8)
    return 9.5


def fac_synthetic(city, x, y, z, did, a):
    """Núcleo Sintético: camadas empilhadas em volta de um eixo de serviço."""
    m = city.m
    city.box(x, y, z, 1.6, 1.6, 7.0, m.core_metal, did, a)
    for k, w in enumerate((6.4, 5.4, 4.4, 3.4)):
        zz = z + 0.6 + k * 1.55
        city.box(x, y, zz, w, w, 0.8, m.facade, did, a)
        city.box(x, y, zz + 0.33, w + 0.08, w + 0.08, 0.12, m.lamp_fluor, did, a)
    city.beacon(x, y, z + 7.3, did, signal=did)
    return 7.5


def fac_probability(city, x, y, z, did, a):
    """Câmara de Probabilidades: cúpula fechada com passarela em volta."""
    m = city.m
    city.add(city.hemi, (x, y, z), (8.0, 8.0, 7.0), m.core_metal, did)
    city.flat_ring(x, y, z + 0.05, 4.4, 0.8, m.metal, did)
    for k in range(6):
        b = a + 2 * math.pi * k / 6
        city.box(
            x + 3.95 * math.cos(b),
            y + 3.95 * math.sin(b),
            z + 0.2,
            0.3,
            0.6,
            0.8,
            m.lamp_fluor,
            did,
            b,
        )
    city.cylinder(x, y, z + 3.3, 0.25, 1.5, m.metal, did, city.cyl8)
    city.beacon(x, y, z + 5.0, did, signal=did)
    return 5.0


def fac_chrono(city, x, y, z, did, a):
    """Cronograma Temporal: torre do relógio, com mostrador nas quatro faces."""
    m = city.m
    city.box(x, y, z, 3.0, 3.0, 12.0, m.facade_tall, did, a)
    for k in range(4):
        b = a + k * math.pi / 2
        p = Vector((x, y, 0)) + Vector((math.cos(b), math.sin(b), 0)) * 1.52
        city.add(
            city.cyl,
            (p.x, p.y, z + 9.6),
            (2.2, 2.2, 0.08),
            m.screen,
            did,
            (math.pi / 2, 0, b + math.pi / 2),
        )
    city.add(
        city.pyramid,
        (x, y, z + 12.0),
        (4.2, 4.2, 3.0),
        m.metal,
        did,
        (0, 0, a + math.pi / 4),
    )
    city.beacon(x, y, z + 15.3, did, signal=did)
    return 15.5


def fac_language(city, x, y, z, did, a):
    """Sintetizador de Linguagem: estação de escuta com um conjunto de antenas."""
    m = city.m
    city.box(x, y, z, 4.0, 4.0, 2.4, m.facade, did, a)
    tips = []
    for k, h in enumerate((7.0, 10.0, 8.5, 12.0, 6.5)):
        b = a + 2 * math.pi * k / 5
        mx, my = x + 2.6 * math.cos(b), y + 2.6 * math.sin(b)
        city.cylinder(mx, my, z, 0.14, h, m.metal, did, city.cyl8)
        city.box(mx, my, z + h - 1.2, 0.2, 1.6, 0.12, m.metal, did, b)
        tips.append((h, mx, my))
    h, mx, my = max(tips)
    city.beacon(mx, my, z + h + 0.3, did, signal=did)
    return 12.0


FACILITY_BUILDERS = {
    "refinaria-dados": fac_refinery,
    "sala-comando-visual": fac_visual,
    "laboratorio-neural": fac_neural,
    "nucleo-sintetico": fac_synthetic,
    "camara-probabilidades": fac_probability,
    "cronograma-temporal": fac_chrono,
    "sintetizador-linguagem": fac_language,
}


# ------------------------------------------------------------------ prédios
def roof_clutter(city, x, y, w, d, h, did, rng):
    """Casa de máquinas, caixa d'água ou condensadores no telhado."""
    m = city.m
    roll = rng.random()
    if roll < 0.3:
        city.box(
            x + rng.uniform(-w, w) * 0.2,
            y + rng.uniform(-d, d) * 0.2,
            h,
            w * 0.35,
            d * 0.35,
            rng.uniform(0.6, 1.4),
            m.metal,
            did,
        )
    elif roll < 0.5:
        city.cylinder(
            x + w * 0.22, y - d * 0.2, h, min(w, d) * 0.17, 1.3, m.rust, did, city.cyl8
        )
    elif roll < 0.65:
        for k in range(2):
            city.box(
                x - w * 0.22 + k * w * 0.34,
                y + d * 0.22,
                h,
                0.8,
                0.8,
                0.45,
                m.metal,
                did,
            )


def housing(city, x, y, w, d, h, did, rng, mat=None):
    """Bloco residencial ou de escritórios, com janelas."""
    m = city.m
    mat = mat or (m.facade_tall if h > 11 else m.facade)
    city.box(x, y, 0, w, d, h, mat, did)
    if h > 5 and rng.random() < 0.2:
        city.box(x, y, h, w * 0.7, d * 0.7, rng.uniform(1.5, 4.0), mat, did)
    else:
        roof_clutter(city, x, y, w, d, h, did, rng)
    if h > 13:
        city.cylinder(x, y, h, 0.1, 3.0, m.metal, did, city.cyl8)
        city.beacon(x, y, h + 3.2, did)


def warehouse(city, x, y, w, d, did, rng):
    """Galpão baixo, de telhado em duas águas ou em serra."""
    m = city.m
    h = rng.uniform(2.6, 4.2)
    city.box(x, y, 0, w, d, h, m.shed, did)
    if rng.random() < 0.55:
        roof = m.rust if rng.random() < 0.3 else m.shed
        city.add(city.gable, (x, y, h), (w, d, min(w, d) * 0.22), roof, did)
    else:
        teeth = max(2, int(w // 2.2))
        tw = w / teeth
        for k in range(teeth):
            cx = x - w / 2 + (k + 0.5) * tw
            city.add(city.wedge, (cx, y, h), (tw, d, 1.0), m.shed, did)
            city.box(
                cx + tw / 2 + 0.03, y, h + 0.1, 0.06, d * 0.9, 0.75, m.skylight, did
            )
    if rng.random() < 0.4:
        city.box(x, y - d / 2 - 0.02, 0.1, w * 0.3, 0.05, 1.8, m.lamp_sodium, did)


def factory(city, x, y, w, d, did, rng):
    """Fábrica com chaminé."""
    m = city.m
    h = rng.uniform(4.0, 7.5)
    city.box(x, y, 0, w, d, h, m.facade_ind, did)
    sx, sy = x + w * 0.3, y + d * 0.3
    hs = h + rng.uniform(5.0, 10.0)
    city.cylinder(sx, sy, 0, 0.45, hs, m.concrete, did, city.cyl8)
    city.cylinder(sx, sy, hs - 1.0, 0.5, 0.4, m.rust, did, city.cyl8)


def tank_farm(city, x, y, w, d, did, rng):
    """Tanques de armazenagem."""
    m = city.m
    r = min(w, d) * 0.24
    spots = ((-0.25, -0.25), (0.25, 0.25), (0.25, -0.25))
    for dx, dy in spots[: rng.randint(2, 3)]:
        tx, ty = x + dx * w, y + dy * d
        h = rng.uniform(2.0, 3.6)
        city.cylinder(tx, ty, 0, r, h, m.shed, did)
        city.add(city.hemi, (tx, ty, h), (2 * r, 2 * r, 0.5 * r), m.shed, did)


def water_tower(city, x, y, did):
    m = city.m
    for sx in (-1, 1):
        for sy in (-1, 1):
            city.rod(
                Vector((x + sx * 1.0, y + sy * 1.0, 0.0)),
                Vector((x + sx * 0.6, y + sy * 0.6, 6.0)),
                0.1,
                m.metal,
                did,
            )
    city.cylinder(x, y, 6.0, 1.3, 2.2, m.rust, did)
    city.add(city.frustum, (x, y, 8.2), (2.7, 2.7, 0.8), m.metal, did)


# Tipo de prédio -> lado mínimo e máximo do terreno
FOOTPRINT = {
    "housing": (2.2, 5.0),
    "warehouse": (4.5, 8.5),
    "factory": (3.5, 6.5),
    "tanks": (4.0, 6.0),
    "water": (2.6, 2.6),
}


def pick_kind(rng, port):
    roll = rng.random()
    if port:
        if roll < 0.45:
            return "warehouse"
        if roll < 0.62:
            return "tanks"
        return "factory" if roll < 0.72 else "housing"
    if roll < 0.72:
        return "housing"
    if roll < 0.86:
        return "warehouse"
    return "factory" if roll < 0.985 else "water"


def place(city, kind, x, y, w, d, h, did, rng, mat=None):
    if kind == "housing":
        housing(city, x, y, w, d, h, did, rng, mat)
    elif kind == "warehouse":
        warehouse(city, x, y, w, d, did, rng)
    elif kind == "factory":
        factory(city, x, y, w, d, did, rng)
    elif kind == "tanks":
        tank_farm(city, x, y, w, d, did, rng)
    else:
        water_tower(city, x, y, did)


def scatter_district(city, did, c, r_in, r_out, rng):
    lo, hi = HEIGHTS[did]
    target = int(0.07 * math.pi * (r_out**2 - r_in**2))
    placed = 0
    for _ in range(target * 40):
        if placed >= target:
            break
        a = rng.uniform(0, 2 * math.pi)
        rad = math.sqrt(rng.uniform(r_in**2, r_out**2))
        x, y = c.x + rad * math.cos(a), c.y + rad * math.sin(a)
        kind = pick_kind(rng, did in PORT_DISTRICTS)
        size_lo, size_hi = FOOTPRINT[kind]
        w, d = rng.uniform(size_lo, size_hi), rng.uniform(size_lo, size_hi)
        if not city.free(x, y, max(w, d) * 0.55):
            continue
        place(city, kind, x, y, w, d, rng.uniform(lo, hi), did, rng)
        city.claim(x, y, max(w, d) * 0.55)
        placed += 1


def scatter_filler(city, district_of, rng, count=560):
    """Resto da cidade entre os setores. Prédios longe de tudo ficam apagados."""
    for _ in range(count * 12):
        if count <= 0:
            break
        x, y = rng.uniform(-125, 125), rng.uniform(-60, 115)
        kind = pick_kind(rng, y < coast_y(x) + 26)
        size_lo, size_hi = FOOTPRINT[kind]
        w, d = rng.uniform(size_lo, size_hi), rng.uniform(size_lo, size_hi)
        rad = max(w, d) * 0.55
        if not city.free(x, y, rad, gap=1.7):
            continue
        roll = rng.random()
        h = (
            rng.uniform(2.0, 6.0)
            if roll < 0.7
            else rng.uniform(6.0, 12.0)
            if roll < 0.95
            else rng.uniform(12.0, 20.0)
        )
        did = district_of(x, y)
        place(city, kind, x, y, w, d, h, did, rng, None if did else city.m.facade_dead)
        city.claim(x, y, rad)
        count -= 1


# ------------------------------------------------------------------ render
def setup_world(city, fog):
    scene = city.scene
    world = bpy.data.worlds.new("night")
    scene.world = world
    if world.node_tree is None:
        world.use_nodes = True
    k = Kit(world.node_tree)
    for node in list(k.n):
        k.n.remove(node)
    out = k.node("ShaderNodeOutputWorld")
    bg = k.node("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (0.016, 0.017, 0.018, 1.0)
    bg.inputs["Strength"].default_value = 1.0
    k.l.new(bg.outputs[0], out.inputs["Surface"])
    if fog > 0:
        vol = k.node("ShaderNodeVolumePrincipled")
        vol.inputs["Density"].default_value = fog
        vol.inputs["Color"].default_value = (0.62, 0.62, 0.6, 1.0)
        vol.inputs["Anisotropy"].default_value = 0.35
        k.l.new(vol.outputs[0], out.inputs["Volume"])


def setup_camera(city, width, height):
    scene = city.scene
    data = bpy.data.cameras.new("map_cam")
    data.type = "ORTHO"
    data.ortho_scale = ORTHO_SCALE
    data.clip_start = 150.0
    data.clip_end = 600.0
    cam = bpy.data.objects.new("map_cam", data)
    scene.collection.objects.link(cam)
    el, az = math.radians(CAMERA_ELEVATION), math.radians(CAMERA_AZIMUTH)
    target = Vector(CAMERA_TARGET)
    cam.location = (
        target
        + Vector(
            (math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))
        )
        * 350
    )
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
    scene.eevee.volumetric_tile_size = "4"
    scene.eevee.volumetric_samples = 64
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
    vs.exposure = 0.6
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_depth = "8"
    scene.render.filepath = str(path)
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print(f"[city-map] {path.name} em {time.time() - t:.1f}s")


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
    for a, b, kind, pts in network_links():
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

    nodes = {did: surface_node(deg) for did, deg, _ in SURFACE}
    nodes.update({did: core_point(deg, CORE_NET_R) for did, deg in CORE})
    nodes[ORACLE] = core_point(ORACLE_NODE_DEG, SPIRE_NET_R)
    nodes = {did: to_px(scene, cam, lifted(p)) for did, p in nodes.items()}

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
def main():
    args = parse_args()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    t0 = time.time()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    city = City(args.seed)
    rng = city.rng

    centers = {}
    for did, deg, r in SURFACE:
        p, n = ring_point(deg)
        centers[did] = (p + n * (r + 6.0), r)

    def district_of(x, y, reach=24.0):
        best, best_d = None, reach
        for did, (c, r) in centers.items():
            d = math.hypot(x - c.x, y - c.y) - r
            if d < best_d:
                best, best_d = did, d
        return best

    build_ground(city)
    anchors = {}
    for did, deg, r in SURFACE:
        c, _ = centers[did]
        p, n = ring_point(deg)
        # Rua curta do anel até a borda do setor
        a = p
        b = p + n * 6.5
        mid = (a + b) / 2
        city.box(
            mid.x,
            mid.y,
            0.03,
            (b - a).length,
            3.4,
            0.05,
            city.m.road,
            did,
            math.atan2(n.y, n.x),
        )
        city.segments.append(((a.x, a.y), (b.x, b.y), 1.7))
        anchors[did] = LANDMARKS[did](city, Frame(c, n), did, rng)
    anchors.update(build_core(city))
    build_pads(city, centers)
    build_boulevards(city, centers, district_of)
    build_ring_streetlamps(city, district_of)
    build_network(city)
    for did, _, r in SURFACE:
        c, _ = centers[did]
        # O marco já reservou o próprio chão; os prédios preenchem o resto.
        scatter_district(city, did, c, 3.0, r + 2.0, rng)
    scatter_filler(city, district_of, rng)
    print(
        f"[city-map] cena montada: {len(city.scene.objects)} objetos em {time.time() - t0:.1f}s"
    )

    setup_world(city, args.fog)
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

    order = [d for d, _, _ in SURFACE] + [d for d, _ in CORE] + [ORACLE]
    colors = dict(zip(order, id_palette(len(order))))
    if "id" in only:
        render_ids(city, out / "city_id.png", colors)

    scene = city.scene
    links, nodes, signals = export_network(city, cam)
    origin = to_px(scene, cam, (0, 0, 0))
    ex = to_px(scene, cam, (1, 0, 0))
    ey = to_px(scene, cam, (0, 1, 0))
    districts = []
    for i, did in enumerate(order):
        if did in centers:
            c, r = centers[did]
            kind = "surface"
        elif did == ORACLE:
            c, r, kind = CORE_C, SPIRE_R, "core"
        else:
            deg = dict(CORE)[did]
            a = math.radians(deg)
            c = CORE_C + Vector((math.cos(a), math.sin(a), 0)) * FACILITY_RING
            r, kind = FACILITY_R, "core"
        districts.append(
            {
                "id": did,
                "kind": kind,
                "order": i,
                "ground": [round(c.x, 2), round(c.y, 2)],
                "radius": r,
                "center_px": to_px(
                    scene, cam, (c.x, c.y, PLATEAU_H if kind == "core" else 0.0)
                ),
                "anchor_px": to_px(scene, cam, anchors[did]),
                "node_px": nodes[did],
                "id_color": [round(v * 255) for v in colors[did]],
            }
        )
    info = {
        "width": args.width,
        "height": args.height,
        "core": {"ground": [CORE_C.x, CORE_C.y], "radius": MOAT_R},
        "ground_px": {
            "origin": origin,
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
