"""Monta a cidade de Python Quest no Blender e renderiza as camadas do mapa.

Roda dentro do Blender. Normalmente é chamado por scripts/build_city_map.py:

    blender -b --factory-startup -P scripts/city_map_scene.py -- --out DIR

Gera em DIR:
    city_dark.png   cidade bloqueada (só AURORA e os sinais de alerta acesos)
    city_lit.png    cidade restaurada (janelas, postes e marcos acesos)
    city_id.png     uma cor chapada por setor, usada para recortar as máscaras
    city_scene.json posição de cada setor na imagem
Com --save-blend também salva city_map.blend para ajustes à mão.

A cidade é original: Docas ao sul, oito setores da superfície num anel e o
Core de AURORA num planalto cercado de água no centro.
"""

import argparse
import json
import math
import random
import sys
import time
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
CORE = [
    ("refinaria-dados", 255),
    ("sala-comando-visual", 285),
    ("laboratorio-neural", 345),
    ("nucleo-sintetico", 15),
    ("camara-probabilidades", 75),
    ("cronograma-temporal", 105),
    ("sintetizador-linguagem", 180),
]
ORACLE = "oraculo-generativo"
BRIDGES = (45, 135, 225, 315)

CAMERA_ELEVATION = 42.0  # graus acima do horizonte
CAMERA_AZIMUTH = 0.0  # 0 = olhando do sul para o norte
CAMERA_TARGET = (0.0, 14.0, 0.0)
ORTHO_SCALE = 216.0

# Cores de luz (RGB linear)
WARM = (1.0, 0.55, 0.22)
AMBER = (1.0, 0.36, 0.06)
TEAL = (0.12, 0.9, 0.78)
CYAN = (0.1, 0.62, 1.0)
RED = (1.0, 0.05, 0.02)
COLD = (0.3, 0.45, 0.9)
MOON = (0.55, 0.68, 1.0)


def coast_y(x):
    """Linha do cais: a terra fica acima (norte) desta curva."""
    return -58.0 + 6.0 * min(abs(x) / 110.0, 1.4) ** 2


def ring_point(deg):
    """Ponto do anel viário e a normal para fora nesse ângulo."""
    a = math.radians(deg)
    p = CORE_C + Vector((RING_RX * math.cos(a), RING_RY * math.sin(a), 0.0))
    n = Vector((math.cos(a) / RING_RX, math.sin(a) / RING_RY, 0.0)).normalized()
    return p, n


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
    strength=7.0,
    palette=(WARM, AMBER, TEAL),
    life=0.025,
    floor_h=1.1,
    col_w=0.9,
    zband=(0.38, 0.82),
    hband=(0.28, 0.78),
    lightable=True,
):
    """Fachada com grade de janelas em coordenadas de mundo.

    Uma fração `density` das janelas acende quando LIGHTS = 1; uma fração `life`
    fica sempre acesa, fria e fraca, para a cidade bloqueada não sumir no escuro.
    """
    mat, k, bsdf = new_mat(name, base, 0.55, 0.15)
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
        COLD,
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
    """Brilho sempre aceso (AURORA, sinais de alerta)."""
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
    mat, k, bsdf = new_mat("water", (0.006, 0.014, 0.028), 0.05)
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
    def __init__(self):
        self.facade = facade_mat("facade", (0.05, 0.056, 0.068), density=0.32)
        self.facade_tall = facade_mat(
            "facade_tall",
            (0.045, 0.055, 0.072),
            density=0.42,
            palette=(WARM, TEAL, CYAN),
        )
        self.facade_dead = facade_mat(
            "facade_dead", (0.042, 0.047, 0.058), lightable=False, life=0.015
        )
        self.rack = facade_mat(
            "rack",
            (0.02, 0.03, 0.035),
            density=0.6,
            strength=6.0,
            palette=(TEAL, CYAN, WARM),
            floor_h=0.55,
            col_w=0.4,
            zband=(0.0, 0.16),
            hband=(0.1, 0.65),
            life=0.0,
        )
        self.concrete = new_mat("concrete", (0.05, 0.052, 0.055), 0.7)[0]
        self.stone = new_mat("stone", (0.055, 0.05, 0.048), 0.8)[0]
        self.metal = new_mat("metal", (0.06, 0.065, 0.075), 0.35, 0.8)[0]
        self.core_metal = new_mat("core_metal", (0.03, 0.045, 0.06), 0.25, 0.9)[0]
        self.crane = new_mat("crane", (0.22, 0.07, 0.02), 0.5, 0.4)[0]
        self.hull = new_mat("hull", (0.06, 0.03, 0.03), 0.5, 0.3)[0]
        self.rock = new_mat("rock", (0.035, 0.035, 0.038), 0.9)[0]
        self.containers = [
            new_mat("box_rust", (0.16, 0.045, 0.025), 0.6, 0.3)[0],
            new_mat("box_teal", (0.02, 0.1, 0.1), 0.6, 0.3)[0],
            new_mat("box_ochre", (0.2, 0.11, 0.025), 0.6, 0.3)[0],
            new_mat("box_slate", (0.06, 0.07, 0.085), 0.6, 0.3)[0],
            new_mat("box_navy", (0.025, 0.04, 0.1), 0.6, 0.3)[0],
        ]
        self.ground = wet_mat("ground", (0.028, 0.031, 0.038), 0.12, 0.6)
        self.road = wet_mat("road", (0.012, 0.013, 0.017), 0.08, 0.4, scale=0.12)
        self.plaza = wet_mat("plaza", (0.03, 0.032, 0.036), 0.15, 0.55, scale=0.2)
        self.water = water_mat()
        self.lamp_warm = lamp_mat("lamp_warm", WARM, 25.0)
        self.lamp_amber = lamp_mat("lamp_amber", AMBER, 30.0)
        self.lamp_teal = lamp_mat("lamp_teal", TEAL, 22.0)
        self.screen = lamp_mat("screen", TEAL, 10.0, off=0.15)
        self.aurora = glow_mat("aurora", CYAN, 18.0)
        self.aurora_soft = glow_mat("aurora_soft", CYAN, 4.0)
        self.aurora_core = glow_mat("aurora_core", (0.6, 0.92, 1.0), 60.0)
        self.red = glow_mat("red_beacon", RED, 30.0)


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
        self.occupied = []  # (x, y, raio) de tudo que já ocupa o chão
        self.segments = []  # (a, b, meia_largura) de ruas retas e pontes
        self.switch_lights = []  # luzes que só acendem com a cidade restaurada
        self.districts = {}  # id -> dados para o JSON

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

    def beacon(self, x, y, z, did=None):
        self.add(self.sphere, (x, y, z), (0.55, 0.55, 0.55), self.m.red, did)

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

    def streetlamp(self, x, y, did, color=WARM, energy=650.0, h=4.2):
        self.cylinder(x, y, 0, 0.12, h, self.m.metal, did, self.cyl8)
        self.box(x, y, h, 0.7, 0.7, 0.25, self.m.lamp_warm, did)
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
            if math.hypot(x - px, y - py) < ROAD_W / 2 + rad + 1.2:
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
    city.cylinder(CORE_C.x, CORE_C.y, 0, PLATEAU_R, PLATEAU_H, m.core_metal)
    city.add(
        mk_annulus("plaza", 0, PLATEAU_R - 1.0, PLATEAU_H + 0.02), CORE_C, mat=m.plaza
    )
    # Circuitos de AURORA no chão do planalto (sempre acesos)
    for r in (10.5, PLATEAU_R - 2.2):
        city.flat_ring(CORE_C.x, CORE_C.y, PLATEAU_H + 0.05, r, 0.35, m.aurora_soft)
    city.cylinder(
        CORE_C.x, CORE_C.y, PLATEAU_H - 0.9, PLATEAU_R + 0.03, 0.3, m.aurora_soft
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
        for g in (gate + side, gate - side):
            city.box(g.x, g.y, 0, 1.0, 1.0, 4.2, m.metal, rz=a)
            city.beacon(g.x, g.y, 4.5)
        # Postes da ponte
        for t in (0.3, 0.7):
            p = inner + (outer - inner) * t
            for s in (side * 0.9, -side * 0.9):
                q = p + s
                city.box(q.x, q.y, 0.45, 0.4, 0.4, 0.4, m.lamp_amber)

    # Luz da lua e céu
    sun = bpy.data.lights.new("moon", "SUN")
    sun.energy = 1.6
    sun.color = MOON
    sun.angle = math.radians(3.0)
    moon = bpy.data.objects.new("moon", sun)
    city.scene.collection.objects.link(moon)
    moon.rotation_euler = (math.radians(55), 0, math.radians(-35))


def build_boulevards(city, centers, district_of):
    """Avenidas radiais entre setores vizinhos: separam as regiões no mapa."""
    angles = [deg for _, deg, _ in SURFACE]
    for i, deg in enumerate(angles):
        nxt = angles[(i + 1) % len(angles)]
        mid = (deg + ((nxt - deg) % 360) / 2) % 360
        p, n = ring_point(mid)
        a = p + n * (ROAD_W / 2)
        length = 70.0
        b = a + n * length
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
            city.streetlamp(q.x, q.y, district_of(q.x, q.y), energy=500.0)
            city.claim(q.x, q.y, 0.6)
            t += 9.0


def build_pads(city, centers):
    """Piso de praça sob cada setor, para cada região ter chão próprio."""
    for did, (c, r) in centers.items():
        if did == "vila-variaveis":
            continue  # o Terminal Alpha fica no cais
        city.add(
            mk_annulus("pad", 0.0, r + 1.5, 0.02, segs=64),
            (c.x, c.y, 0),
            mat=city.m.plaza,
            did=did,
        )
        city.flat_ring(c.x, c.y, 0.025, r + 1.5, 0.35, city.m.lamp_amber, did)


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
            city.box(x, y, 0, 0.5, 0.5, 0.6, city.m.lamp_amber, did)
            city.light((x, y - 1.0, 2.0), WARM, 260, did, cutoff=10)
        x += 7.0


# ------------------------------------------------------------------ marcos dos setores
def crane(city, x, y, did, h=13.0, reach=16.0):
    m = city.m
    for lx in (-2.2, 2.2):
        for ly in (-1.5, 2.5):
            city.box(x + lx, y + ly, 0, 0.6, 0.6, h, m.crane, did)
    city.box(x, y + 0.5, h, 5.6, 1.0, 1.0, m.crane, did)
    city.box(x, y + 0.5 - reach / 2 + 3, h + 1.0, 1.4, reach + 6, 1.0, m.crane, did)
    city.box(x, y + 1.6, h + 2.0, 2.0, 2.4, 1.6, m.facade, did)
    city.box(x, y + 0.5 - reach + 0.6, h + 0.6, 0.8, 0.8, 0.4, m.lamp_amber, did)
    city.light((x, y + 0.5 - reach + 0.6, h - 0.5), WARM, 900, did, cutoff=24)
    city.beacon(x, y + 0.5 - reach + 0.6, h + 2.3, did)
    city.claim(x, y + 0.5, 3.6)


def lm_terminal_alpha(city, c, did, rng):
    m = city.m
    cy = coast_y(c.x)
    city.box(c.x - 4, cy + 9, 0, 13, 6.5, 4.6, m.facade, did)
    city.box(c.x - 6, cy + 9, 4.6, 5.0, 4.0, 2.2, m.facade, did)
    city.cylinder(c.x + 1.0, cy + 9.6, 4.6, 0.28, 11.0, m.metal, did)
    city.add(
        city.hemi,
        (c.x + 1.0, cy + 9.6, 12.8),
        (3.4, 3.4, 1.5),
        m.metal,
        did,
        (math.radians(60), 0, math.radians(200)),
    )
    city.ring(c.x + 1.0, cy + 9.6, 10.5, 1.3, m.lamp_teal, did)
    city.ring(c.x + 1.0, cy + 9.6, 7.5, 1.6, m.lamp_teal, did)
    city.beacon(c.x + 1.0, cy + 9.6, 15.9, did)
    city.light((c.x + 1.0, cy + 7.0, 9.0), TEAL, 2600, did, cutoff=30)
    city.claim(c.x - 4, cy + 9, 7.5)
    for dx in (-8.0, 5.0):
        crane(city, c.x + dx, cy + 1.2, did)
    for dx in (-17.0, 16.0):
        city.box(c.x + dx, cy - 9, -1.2, 4.0, 18.0, 1.5, m.concrete, did)
        for t in range(3):
            city.box(
                c.x + dx + 1.6, cy - 3 - t * 6, 0.3, 0.4, 0.4, 0.35, m.lamp_amber, did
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
    city.light((sx + 10, sy - 3, 6.0), WARM, 700, did, cutoff=20)
    # Contêineres no cais
    for i in range(4):
        for s in range(rng.randint(1, 3)):
            city.box(
                c.x + 9 + i * 0.0,
                cy + 4 + i * 2.8,
                s * 2.5,
                6.0,
                2.4,
                2.5,
                rng.choice(m.containers),
                did,
            )
    city.claim(c.x + 9, cy + 8, 5.0)
    city.streetlamp(c.x - 12, cy + 3, did)
    city.streetlamp(c.x + 3, cy + 15, did)
    return Vector((c.x + 1.0, cy + 9.6, 17.5))


def lm_routing(city, c, did, rng):
    m = city.m
    city.add(mk_annulus("roundabout", 4.6, 8.2, 0.05), (c.x, c.y, 0), mat=m.road)
    city.cylinder(c.x, c.y, 0, 4.6, 0.4, m.concrete, did)
    for a in (25, 150, 265):
        r = math.radians(a)
        city.box(
            c.x + math.cos(r) * 11.5,
            c.y + math.sin(r) * 11.5,
            0.05,
            7.0,
            3.6,
            0.05,
            m.road,
            did,
            r,
        )
        city.segments.append(
            (
                (c.x + math.cos(r) * 8, c.y + math.sin(r) * 8),
                (c.x + math.cos(r) * 15, c.y + math.sin(r) * 15),
                1.8,
            )
        )
    h = 20.0
    city.add(
        city.pyramid, (c.x, c.y, 0.4), (4.2, 4.2, h), m.metal, did, (0, 0, math.pi / 4)
    )
    for z in (5.0, 9.5, 14.0):
        r = 2.1 * (1 - 0.76 * z / h) + 0.35
        city.ring(c.x, c.y, z, r, m.lamp_teal, did, thick=True)
    city.beacon(c.x, c.y, h + 0.8, did)
    city.light((c.x, c.y - 3, 10.0), TEAL, 2400, did, cutoff=28)
    for a in range(0, 360, 60):
        r = math.radians(a + 30)
        city.box(
            c.x + math.cos(r) * 3.2,
            c.y + math.sin(r) * 3.2,
            0.4,
            0.9,
            0.9,
            1.4,
            m.metal,
            did,
        )
    city.claim(c.x, c.y, 8.6)
    return Vector((c.x, c.y, h + 3))


def lm_list_nest(city, c, did, rng):
    m = city.m
    for row in range(5):
        for col in range(3):
            x = c.x - 7 + col * 7
            y = c.y - 7.5 + row * 3.7
            for s in range(rng.randint(1, 4)):
                city.box(x, y, s * 2.6, 6.0, 2.4, 2.6, rng.choice(m.containers), did)
    # Pórtico rolante sobre o pátio
    h = 13.0
    for lx in (-11.0, 11.0):
        for ly in (-1.2, 1.2):
            city.box(c.x + lx, c.y + ly, 0, 0.8, 0.8, h, m.crane, did)
    city.box(c.x, c.y, h, 23.0, 2.6, 1.2, m.crane, did)
    city.box(c.x + 3, c.y, h - 1.6, 2.4, 2.2, 1.6, m.facade, did)
    for lx in (-6.0, 6.0):
        city.box(c.x + lx, c.y - 1.4, h - 0.2, 0.8, 0.3, 0.3, m.lamp_amber, did)
        city.light((c.x + lx, c.y - 1.5, h - 1.0), WARM, 1100, did, cutoff=24)
    city.beacon(c.x - 11, c.y, h + 1.6, did)
    city.claim(c.x, c.y, 11.5)
    return Vector((c.x, c.y, h + 4))


def lm_iteration(city, c, did, rng):
    m = city.m
    top = 5.0
    city.add(city.frustum, (c.x, c.y, 0), (22, 22, top), m.rock, did)
    city.cylinder(c.x, c.y, top, 2.3, 8.5, m.metal, did)
    city.ring(c.x, c.y, top + 4.0, 2.45, m.lamp_teal, did, thick=True)
    city.ring(c.x, c.y, top + 7.0, 2.45, m.lamp_teal, did, thick=True)
    loop_r = 6.0
    city.ring(c.x, c.y, top + 6.5, loop_r, m.metal, did, thick=True)
    city.ring(c.x, c.y, top + 6.95, loop_r, m.lamp_amber, did)
    for k in range(8):
        a = 2 * math.pi * k / 8
        city.cylinder(
            c.x + loop_r * math.cos(a),
            c.y + loop_r * math.sin(a),
            top,
            0.28,
            6.5,
            m.metal,
            did,
            city.cyl8,
        )
    city.beacon(c.x, c.y, top + 9.0, did)
    city.light((c.x, c.y - 4, top + 6.0), WARM, 2600, did, cutoff=30)
    # Radar na encosta
    rx, ry = c.x + 7.5, c.y - 5.5
    city.cylinder(rx, ry, 0, 0.4, 7.0, m.metal, did, city.cyl8)
    city.add(
        city.hemi,
        (rx, ry, 7.2),
        (3.0, 3.0, 1.2),
        m.metal,
        did,
        (math.radians(70), 0, math.radians(150)),
    )
    city.claim(c.x, c.y, 11.5)
    return Vector((c.x, c.y, top + 12))


def lm_functions(city, c, did, rng):
    m = city.m
    for i in range(-2, 3):
        for j in range(-2, 3):
            if i == 0 and j == 0:
                continue
            ring_n = max(abs(i), abs(j))
            if ring_n == 2 and abs(i) + abs(j) == 4:
                continue
            h = rng.uniform(7.0, 13.0) * (1.0 - 0.12 * ring_n)
            x, y = c.x + i * 3.4, c.y + j * 3.4
            city.box(x, y, 0, 1.9, 1.9, h, m.rack, did)
            city.box(x, y, h, 1.2, 1.2, 0.3, m.lamp_teal, did)
    city.box(c.x, c.y, 0, 3.2, 3.2, 21.0, m.rack, did)
    city.ring(c.x, c.y, 21.3, 1.9, m.lamp_teal, did, thick=True)
    city.cylinder(c.x, c.y, 21.0, 0.15, 4.0, m.metal, did, city.cyl8)
    city.beacon(c.x, c.y, 25.2, did)
    city.light((c.x, c.y - 6, 9.0), TEAL, 2600, did, cutoff=30)
    city.claim(c.x, c.y, 9.0)
    return Vector((c.x, c.y, 27))


def lm_crypt(city, c, did, rng):
    m = city.m
    z = 0.0
    for w, h in ((17.0, 2.4), (12.5, 2.4), (8.5, 2.4)):
        city.box(c.x, c.y, z, w, w, h, m.stone, did)
        city.box(
            c.x,
            c.y - w / 2 - 0.02,
            z + h * 0.55,
            w * 0.55,
            0.12,
            0.22,
            m.lamp_amber,
            did,
        )
        z += h
    city.box(c.x, c.y, z, 4.5, 4.5, 3.6, m.stone, did)
    city.box(c.x, c.y - 2.27, z + 0.4, 1.1, 0.1, 2.6, m.lamp_amber, did)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = c.x + sx * 10.2, c.y + sy * 10.2
            city.box(x, y, 0, 1.0, 1.0, 7.5, m.stone, did)
            city.box(x, y, 7.5, 0.6, 0.6, 0.6, m.lamp_amber, did)
    city.light((c.x, c.y - 10, 6.0), WARM, 2400, did, cutoff=28)
    city.beacon(c.x, c.y, z + 4.0, did)
    city.claim(c.x, c.y, 11.0)
    return Vector((c.x, c.y, z + 7))


def lm_fortress(city, c, did, rng):
    m = city.m
    half, t, h, gate = 11.0, 1.6, 5.5, 4.0
    seg = half - gate / 2
    for sx, sy, horiz in ((0, -1, True), (0, 1, True), (-1, 0, False), (1, 0, False)):
        for s in (-1, 1):
            off = s * (gate / 2 + seg / 2)
            if horiz:
                city.box(c.x + off, c.y + sy * half, 0, seg, t, h, m.concrete, did)
            else:
                city.box(c.x + sx * half, c.y + off, 0, t, seg, h, m.concrete, did)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = c.x + sx * half, c.y + sy * half
            city.cylinder(x, y, 0, 2.2, 9.0, m.concrete, did)
            city.ring(x, y, 8.0, 2.25, m.lamp_amber, did)
            city.beacon(x, y, 9.4, did)
    for k in range(-2, 3):
        city.box(
            c.x + k * 4.0, c.y - half - 0.85, h - 0.6, 0.5, 0.1, 0.3, m.lamp_warm, did
        )
    city.box(c.x, c.y + 2.5, 0, 7.0, 7.0, 13.0, m.facade_tall, did)
    city.box(c.x, c.y + 2.5, 13.0, 3.0, 3.0, 2.0, m.metal, did)
    city.box(c.x, c.y - 5.5, 0, 13.0, 3.6, 3.4, m.facade, did)
    city.light((c.x, c.y - 4, 8.0), WARM, 2400, did, cutoff=28)
    city.claim(c.x, c.y, half + 2.8)
    return Vector((c.x, c.y + 2.5, 18))


def lm_bunker(city, c, did, rng):
    m = city.m
    for dx, dy, r in ((0.0, 1.5, 5.5), (-6.2, -3.4, 3.6), (5.8, -3.8, 3.2)):
        city.add(
            city.hemi,
            (c.x + dx, c.y + dy, 0),
            (2 * r, 2 * r, 1.25 * r),
            m.concrete,
            did,
        )
        city.beacon(c.x + dx, c.y + dy, 0.62 * r * 2 + 0.3, did)
    dz = c.y + 1.5 - 5.3
    city.box(c.x, dz, 0, 4.2, 1.6, 3.4, m.metal, did)
    city.box(c.x, dz - 0.82, 3.0, 3.6, 0.1, 0.25, m.lamp_amber, did)
    city.box(c.x, dz - 0.82, 0.1, 0.18, 0.1, 2.9, m.lamp_amber, did)
    for vx, vy in ((-3.5, 5.0), (3.8, 4.5), (8.5, 1.0)):
        city.cylinder(c.x + vx, c.y + vy, 0, 0.6, 3.2, m.metal, did)
    city.light((c.x, dz - 3, 3.0), RED, 160, did, cutoff=12, always=True)
    city.light((c.x, dz - 3, 5.0), WARM, 1800, did, cutoff=24)
    city.claim(c.x, c.y, 10.0)
    return Vector((c.x, c.y + 1.5, 11))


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
    "floresta-funcoes": (5.0, 14.0),
    "cripta-dicionarios": (3.0, 8.0),
    "fortaleza-oop": (3.0, 8.0),
    "bunker-excecoes": (1.5, 4.0),
}


# ------------------------------------------------------------------ Core
def build_core(city):
    m = city.m
    base = PLATEAU_H
    cx, cy = CORE_C.x, CORE_C.y
    # Torre de AURORA (Oráculo Generativo)
    city.cylinder(cx, cy, base, 7.0, 3.0, m.core_metal, ORACLE)
    city.ring(cx, cy, base + 3.0, 7.05, m.aurora, ORACLE, thick=True)
    city.add(city.frustum, (cx, cy, base + 3.0), (9.4, 9.4, 11.0), m.core_metal, ORACLE)
    city.add(
        city.spire_top, (cx, cy, base + 14.0), (6.4, 6.4, 18.0), m.core_metal, ORACLE
    )
    for z, r in (
        (6.0, 4.2),
        (10.0, 3.6),
        (14.5, 3.15),
        (19.0, 2.5),
        (24.0, 1.85),
        (28.5, 1.25),
    ):
        city.ring(cx, cy, base + z, r, m.aurora, ORACLE, thick=True)
    city.cylinder(cx, cy, base + 32.0, 0.25, 7.0, m.core_metal, ORACLE, city.cyl8)
    city.add(city.sphere, (cx, cy, base + 33.0), (2.4, 2.4, 2.4), m.aurora_core, ORACLE)
    city.light(
        (cx, cy - 2, base + 18.0),
        CYAN,
        30000,
        ORACLE,
        cutoff=80,
        radius=2.0,
        always=True,
    )
    city.light(
        (cx, cy, base + 34.0), CYAN, 9000, ORACLE, cutoff=60, radius=1.0, always=True
    )
    oracle_anchor = Vector((cx, cy, base + 40.0))

    anchors = {}
    for did, deg in CORE:
        a = math.radians(deg)
        x, y = cx + FACILITY_RING * math.cos(a), cy + FACILITY_RING * math.sin(a)
        # Linha de circuito do centro até a instalação
        mid_r = (10.5 + FACILITY_RING - FACILITY_R) / 2
        length = FACILITY_RING - FACILITY_R - 10.5
        city.box(
            cx + mid_r * math.cos(a),
            cy + mid_r * math.sin(a),
            base + 0.03,
            length,
            0.25,
            0.04,
            m.aurora_soft,
            rz=a,
        )
        top = FACILITY_BUILDERS[did](city, x, y, base, did, a)
        city.light(
            (x - 1.5 * math.cos(a), y - 1.5 * math.sin(a), base + 5.0),
            WARM,
            1400,
            did,
            cutoff=16,
        )
        anchors[did] = Vector((x, y, base + top + 2.5))
    anchors[ORACLE] = oracle_anchor
    return anchors


def fac_refinery(city, x, y, z, did, a):
    m = city.m
    for k in range(3):
        b = a + 2 * math.pi * k / 3
        city.cylinder(
            x + 2.0 * math.cos(b), y + 2.0 * math.sin(b), z, 1.5, 4.6, m.metal, did
        )
        city.ring(
            x + 2.0 * math.cos(b),
            y + 2.0 * math.sin(b),
            z + 3.6,
            1.55,
            m.lamp_amber,
            did,
        )
    city.cylinder(x, y, z, 0.55, 11.0, m.metal, did)
    city.beacon(x, y, z + 11.3, did)
    return 11.0


def fac_visual(city, x, y, z, did, a):
    m = city.m
    city.box(x, y, z, 7.0, 5.0, 3.0, m.facade, did, a)
    for k in (-1, 0, 1):
        px = x + k * 2.3 * -math.sin(a)
        py = y + k * 2.3 * math.cos(a)
        city.add(
            city.cube,
            (px, py, z + 3.2),
            (0.2, 2.0, 1.6),
            m.screen,
            did,
            (0, math.radians(-25), a),
        )
    return 5.0


def fac_neural(city, x, y, z, did, a):
    m = city.m
    nodes = [
        (0, 0, 6.0),
        (2.4, 1.2, 4.0),
        (-2.2, 1.5, 4.5),
        (1.4, -2.3, 3.5),
        (-1.6, -2.0, 5.0),
    ]
    pts = []
    for dx, dy, h in nodes:
        city.cylinder(x + dx, y + dy, z, 0.16, h, m.metal, did, city.cyl8)
        city.add(city.sphere, (x + dx, y + dy, z + h), (1.5, 1.5, 1.5), m.screen, did)
        pts.append(Vector((x + dx, y + dy, z + h)))
    for p in pts[1:]:
        v = p - pts[0]
        mid = (p + pts[0]) / 2
        city.add(
            city.cube,
            mid,
            (v.length, 0.12, 0.12),
            m.metal,
            did,
            v.to_track_quat("X", "Z").to_euler(),
        )
    return 7.0


def fac_synthetic(city, x, y, z, did, a):
    m = city.m
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for k in range(3):
                mat = m.screen if (i + j + k) % 3 == 0 else m.core_metal
                city.box(x + i * 1.6, y + j * 1.6, z + k * 1.6, 1.1, 1.1, 1.1, mat, did)
    return 5.0


def fac_probability(city, x, y, z, did, a):
    m = city.m
    city.add(city.hemi, (x, y, z), (8.0, 8.0, 6.0), m.core_metal, did)
    city.ring(x, y, z + 0.6, 4.05, m.lamp_amber, did)
    city.box(
        x + 3.9 * math.cos(a + math.pi),
        y + 3.9 * math.sin(a + math.pi),
        z,
        0.2,
        1.4,
        2.4,
        m.lamp_amber,
        did,
        a,
    )
    return 3.5


def fac_chrono(city, x, y, z, did, a):
    m = city.m
    city.box(x, y, z, 2.8, 2.8, 12.0, m.facade_tall, did, a)
    city.ring(
        x,
        y,
        z + 12.0 + 2.2,
        2.2,
        m.lamp_amber,
        did,
        thick=True,
        rot=(math.pi / 2, 0, a + math.pi / 2),
    )
    city.beacon(x, y, z + 16.8, did)
    return 15.0


def fac_language(city, x, y, z, did, a):
    m = city.m
    city.box(x, y, z, 4.0, 4.0, 2.4, m.facade, did, a)
    for k, h in enumerate((7.0, 10.0, 8.5, 12.0, 6.5)):
        b = a + 2 * math.pi * k / 5
        mx, my = x + 2.6 * math.cos(b), y + 2.6 * math.sin(b)
        city.cylinder(mx, my, z, 0.14, h, m.metal, did, city.cyl8)
        city.box(mx, my, z + h, 0.4, 0.4, 0.4, m.lamp_teal, did)
    city.beacon(
        x + 2.6 * math.cos(a + 3 * 2 * math.pi / 5),
        y + 2.6 * math.sin(a + 3 * 2 * math.pi / 5),
        z + 12.4,
        did,
    )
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
def building(city, x, y, w, d, h, did, rng, mat=None):
    m = city.m
    mat = mat or (m.facade_tall if h > 11 else m.facade)
    city.box(x, y, 0, w, d, h, mat, did)
    roll = rng.random()
    if roll < 0.35:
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
    elif roll < 0.5 and h > 5:
        city.box(x, y, h, w * 0.7, d * 0.7, rng.uniform(1.5, 4.0), mat, did)
    if h > 13:
        city.cylinder(x, y, h, 0.1, 3.0, m.metal, did, city.cyl8)
        city.beacon(x, y, h + 3.2, did)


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
        w, d = rng.uniform(2.2, 5.0), rng.uniform(2.2, 5.0)
        if not city.free(x, y, max(w, d) * 0.55):
            continue
        h = rng.uniform(lo, hi)
        building(city, x, y, w, d, h, did, rng)
        city.claim(x, y, max(w, d) * 0.55)
        placed += 1


def scatter_filler(city, district_of, rng, count=620):
    """Resto da cidade entre os setores. Prédios longe de tudo ficam apagados."""
    for _ in range(count * 12):
        if count <= 0:
            break
        x, y = rng.uniform(-125, 125), rng.uniform(-60, 115)
        w, d = rng.uniform(2.4, 6.0), rng.uniform(2.4, 6.0)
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
        building(city, x, y, w, d, h, did, rng, None if did else city.m.facade_dead)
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
    bg.inputs["Color"].default_value = (0.012, 0.02, 0.04, 1.0)
    bg.inputs["Strength"].default_value = 1.0
    k.l.new(bg.outputs[0], out.inputs["Surface"])
    if fog > 0:
        vol = k.node("ShaderNodeVolumePrincipled")
        vol.inputs["Density"].default_value = fog
        vol.inputs["Color"].default_value = (0.55, 0.65, 0.85, 1.0)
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
        anchors[did] = LANDMARKS[did](city, c, did, rng)
    anchors.update(build_core(city))
    build_pads(city, centers)
    build_boulevards(city, centers, district_of)
    build_ring_streetlamps(city, district_of)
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
    }
    (out / "city_scene.json").write_text(json.dumps(info, indent=2), encoding="utf-8")
    print(f"[city-map] total {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
