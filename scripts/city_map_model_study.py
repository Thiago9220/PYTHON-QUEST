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
from city_map_scene import (
    Frame, V, build_city, place_loading_canopy, place_switchgear, set_lights,
    setup_camera, setup_world,
)


ALPHA, ROUTING = (entry[0] for entry in layout.SURFACE[:2])


def collection(parent, name):
    group = bpy.data.collections.new(name)
    parent.children.link(group)
    return group


def move(obj, group):
    for current in tuple(obj.users_collection):
        current.objects.unlink(obj)
    group.objects.link(obj)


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
    city, _ = build_city(7, "dusk", service_additions=False)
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
        did, center, direction, _, _ = entry
        angle = direction + (240 if group == overlay_routing else 0)
        frame = Frame(V(center), V(layout.sector_frame(angle)))
        model(city, frame, did)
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
