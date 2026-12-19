"""Blender -b -P scripts/d04/camera.py. Travellings na maquete original."""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

sys.dont_write_bytecode = True
base = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(base / "scripts"))
import city_map_scene as city_map

out = base / "dist/d04/flight"
out.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
city, _ = city_map.build_city(7, "dusk")
city_map.setup_world(city)
camera = city_map.setup_camera(city, 1920, 1080)
camera.data.type = "PERSP"
camera.data.clip_start = 0.5
camera.data.lens = 45
scene = city.scene
scene.render.fps = 30
scene.render.engine = "BLENDER_EEVEE"
scene.eevee.taa_render_samples = 12
scene.eevee.use_shadows = True
scene.eevee.use_raytracing = True
scene.eevee.use_fast_gi = True
scene.eevee.fast_gi_method = "GLOBAL_ILLUMINATION"
scene.eevee.fast_gi_ray_count = 2
scene.eevee.fast_gi_step_count = 8
scene.eevee.fast_gi_distance = 14
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = city_map.LIGHTING["dusk"].exposure + 0.32
scene.render.image_settings.file_format = "JPEG"
scene.render.image_settings.quality = 97
scene.render.image_settings.color_mode = "RGB"
scene.render.use_persistent_data = True

# Posições, alvos e distância focal, com folga para os cortes.
shots = {
    "dock": (66, ( -14,-88,32), (9,-77,17), (11,-46,4), (14,-45,6), 43, 47),
    "beacon": (60, (-77,36,68), (-42,45,51), (-45,66,18), (-45,66,30), 43, 50),
    "grid": (90, (59,-105,92), (4,-147,133), (11,17,6), (0,13,5), 36, 35),
}

def move(name, f):
    n, a,b,c,d, l1,l2 = shots[name]
    t = f/(n-1)
    camera.location = Vector(a).lerp(Vector(b),t)
    camera.data.lens = l1+(l2-l1)*t
    camera.rotation_euler = (Vector(c).lerp(Vector(d),t)-camera.location).to_track_quat("-Z","Y").to_euler()
    scene.render.filepath = str(out / f"{name}{f:03}.jpg")
    scene.frame_set(f+1)
    bpy.ops.render.render(write_still=True)

city_map.set_lights(city, True)
for name, (count,*_) in shots.items():
    for f in range(count):
        if not (out / f"{name}{f:03}.jpg").exists():
            move(name,f)

