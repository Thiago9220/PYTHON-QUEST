"""Monta propostas de geometria editável sobre a cidade existente.

blender -b --python-exit-code 1 -P scripts/city_map_model_study.py -- --out dist/city-model-study

O estudo usa o cenário do jogo como base e salva os acréscimos em collections
independentes. Também renderiza cada detalhe com e sem a nova geometria.
"""

import argparse
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import city_map_layout as layout
from city_map_scene import Frame, V, build_city, set_lights, setup_camera, setup_world


ALPHA, ROUTING = (entry[0] for entry in layout.SURFACE[:2])


def collection(parent, name):
    group = bpy.data.collections.new(name)
    parent.children.link(group)
    return group


def move(obj, group):
    for current in tuple(obj.users_collection):
        current.objects.unlink(obj)
    group.objects.link(obj)


def place_loading_canopy(city, f):
    """Cobertura lateral do galpão, entre sua fachada e o trilho do guindaste."""
    mat = city.m.pilot
    dock_edge = -11.38
    gutter_edge = -11.58
    warehouse_face = -9.53
    for v in (-12.4, -8.6, -4.8):
        city.fbox(f, dock_edge, v, 0.14, 0.67, 0.67, 0.52, mat.concrete, ALPHA).name = "Sapata do pórtico"
        city.fbox(f, dock_edge, v, 0.66, 0.24, 0.28, 2.73, mat.ochre, ALPHA).name = "Pilar do pórtico"
        city.beam(f.at(dock_edge, v, 3.39), f.at(warehouse_face, v, 4.09), 0.20, 0.23, mat.steel, ALPHA).name = "Travessa inclinada"
        city.beam(f.at(dock_edge, v, 2.70), f.at(-10.98, v, 3.66), 0.13, 0.15, mat.steel, ALPHA).name = "Mão francesa"

    for u, z in ((dock_edge, 3.44), (warehouse_face, 4.13)):
        city.beam(f.at(u, -13.05, z), f.at(u, -4.18, z), 0.21, 0.17, mat.steel, ALPHA).name = "Viga longitudinal"
    for v in (-11.56, -8.62, -5.68):
        city.beam(f.at(gutter_edge, v, 3.57), f.at(-9.46, v, 4.30), 2.91, 0.09, mat.green, ALPHA).name = "Painel de cobertura"
    city.beam(f.at(gutter_edge, -13.06, 3.55), f.at(gutter_edge, -4.18, 3.55), 0.18, 0.19, mat.ochre, ALPHA).name = "Calha do cais"
    city.rod(f.at(gutter_edge, -12.57, 3.47), f.at(gutter_edge, -12.57, 0.19), 0.068, mat.steel, ALPHA).name = "Tubo de drenagem"
    city.fbox(f, -10.48, -8.52, 0.14, 1.65, 8.41, 0.27, mat.concrete, ALPHA).name = "Faixa de inspeção coberta"
    for v in (-11.35, -8.50, -5.66):
        city.fbox(f, -10.75, v, 3.55, 0.79, 0.27, 0.09, mat.paint, ALPHA).name = "Luminária de bancada"


def place_switchgear(city, arm):
    """Módulo externo de seccionamento ligado ao abrigo do ramal sul."""
    p = city.m.pilot
    city.fbox(arm, 10.73, 2.56, 0.13, 3.35, 1.95, 0.52, p.concrete, ROUTING).name = "Base do seccionador"
    city.fbox(arm, 10.73, 2.53, 0.65, 2.94, 1.30, 1.27, p.green, ROUTING).name = "Armário de seccionamento"
    city.fbox(arm, 10.73, 2.53, 1.92, 3.15, 1.50, 0.16, p.steel, ROUTING).name = "Tampa do armário"
    for u in (9.88, 10.73, 11.58):
        city.fbox(arm, u, 3.21, 0.84, 0.70, 0.095, 0.88, p.steel, ROUTING).name = "Porta de serviço"
        insulator = arm.at(u, 2.50, 0)
        city.cylinder(insulator.x, insulator.y, 2.08, 0.15, 0.83, p.steel, ROUTING, city.cyl8).name = "Haste do isolador"
        for z in (2.17, 2.35, 2.53, 2.71):
            city.cylinder(insulator.x, insulator.y, z, 0.23, 0.083, p.concrete, ROUTING, city.cyl8).name = "Aleta do isolador"
        city.rod(arm.at(u, 2.50, 2.95), arm.at(u, 1.88, 3.75), 0.09, p.copper, ROUTING).name = "Derivação de cobre"
        city.rod(arm.at(u, 1.88, 3.75), arm.at(u, 1.61, 3.20), 0.09, p.copper, ROUTING).name = "Entrada da derivação"
    for u in (9.24, 12.22):
        city.fbox(arm, u, 3.41, 0.64, 0.19, 0.22, 0.92, p.ochre, ROUTING).name = "Montante de proteção"
    city.fbox(arm, 10.73, 3.41, 1.39, 3.17, 0.13, 0.16, p.ochre, ROUTING).name = "Barra de proteção"


def camera(scene, group, name, target, offset, scale):
    data = bpy.data.cameras.new(name)
    data.type = "ORTHO"
    data.ortho_scale = scale
    obj = bpy.data.objects.new(name, data)
    group.objects.link(obj)
    target = Vector(target)
    obj.location = target + Vector(offset)
    obj.rotation_euler = (target - obj.location).to_track_quat("-Z", "Y").to_euler()
    return obj


def setup_review(scene, overview):
    shading = scene.display.shading
    shading.light = "STUDIO"
    shading.color_type = "OBJECT"
    shading.show_cavity = True
    shading.cavity_type = "BOTH"
    shading.show_shadows = True
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.render.resolution_x = 1440
    scene.render.resolution_y = 900
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.view_settings.view_transform = "Standard"
    scene.camera = overview
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                space = area.spaces.active
                space.shading.color_type = "OBJECT"
                space.shading.show_cavity = True
                space.shading.cavity_type = "BOTH"
                space.overlay.show_floor = False
                space.overlay.show_extras = False
                space.region_3d.view_perspective = "CAMERA"
                space.region_3d.view_camera_zoom = 9


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--out", type=Path, required=True)
    args = ap.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    out = args.out.resolve()
    out.mkdir(parents=True, exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    city, _ = build_city(7, "dusk")
    setup_world(city)
    set_lights(city, True)
    scene = city.scene
    scene.name = "Python Quest · Estudo de modelagem"
    baseline = collection(scene.collection, "01 · Cidade-base")
    alpha_base = collection(baseline, "Terminal Alpha e Docas")
    routing_base = collection(baseline, "Nó de Roteamento")
    context = collection(baseline, "Entorno")
    cameras = collection(scene.collection, "04 · Câmeras de revisão")
    original_camera = setup_camera(city, 2880, 1620)
    original_camera.name = "Mapa do jogo"
    move(original_camera, cameras)
    base_groups = {ALPHA: alpha_base, ROUTING: routing_base}
    for obj in tuple(scene.collection.objects):
        group = base_groups.get(obj.get("district"), context)
        move(obj, group)
        obj.color = (0.42, 0.45, 0.46, 1.0) if group != context else (0.31, 0.34, 0.35, 1.0)

    overlay_alpha = collection(scene.collection, "02 · Docas — cobertura e inspeção")
    overlay_routing = collection(scene.collection, "03 · Nó — seccionador externo")
    for entry, group, model in (
        (layout.SURFACE[0], overlay_alpha, place_loading_canopy),
        (layout.SURFACE[1], overlay_routing, place_switchgear),
    ):
        _, center, direction, _, _ = entry
        angle = direction + (240 if group == overlay_routing else 0)
        frame = Frame(V(center), V(layout.sector_frame(angle)))
        model(city, frame)
        colors = {
            city.m.pilot.ochre: (0.91, 0.57, 0.18, 1.0),
            city.m.pilot.green: (0.22, 0.61, 0.44, 1.0),
            city.m.pilot.copper: (0.88, 0.47, 0.19, 1.0),
            city.m.pilot.steel: (0.22, 0.38, 0.42, 1.0),
        }
        for obj in tuple(scene.collection.objects):
            move(obj, group)
            obj.color = colors.get(obj.active_material, (0.67, 0.78, 0.72, 1.0))
            assert obj.type == "MESH"
        print(f"[study] {group.name}: {len(group.objects)} objetos editáveis")

    overview = camera(scene, cameras, "Piloto · vista geral", (20, -31, 7), (-22, -68, 55), 77)
    dock_shot = camera(scene, cameras, "Docas · galpão de carga", (3.6, -52.8, 3.0), (-6, -31, 39), 20)
    grid_shot = camera(scene, cameras, "Nó · ramal sul", (36.0, -17.5, 4.8), (27, -23, 32), 22)
    setup_review(scene, overview)
    bpy.context.preferences.filepaths.file_preview_type = "NONE"
    bpy.ops.wm.save_as_mainfile(filepath=str(out / "python-quest-estudo-3d.blend"), compress=True)

    for key, shot, group in (("docas", dock_shot, overlay_alpha), ("no", grid_shot, overlay_routing)):
        scene.camera = shot
        for stage, hidden in (("antes", True), ("proposta", False)):
            group.hide_render = hidden
            scene.render.filepath = str(out / f"{key}-{stage}.png")
            bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
