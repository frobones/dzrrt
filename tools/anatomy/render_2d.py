"""
Render the 2D body figure from the Z-Anatomy body, and place Acu361's points and
channel lines on it.

Run inside Blender (5.x) with an empty scene:

    blender -b --factory-startup --python tools/anatomy/render_2d.py -- \
        temp/acu361 temp/acu361-site/garment.glb docs

temp/acu361 holds Acu361's points.json, meridians.json and skin.glb (from its data/ and
data/body/ folders), and garment.glb is the fitted shorts from its explorer
(site/display/garment.glb); docs/models/README.md says where to get them. The script writes the front and back
figures to docs/img/body-front.webp and body-back.webp, and the points and lines to
docs/js/data/body-2d.js.

Both figures are orthographic views of the body framed exactly on the figure's
300 x 640 box (body_frame.py), so a figure position and a body position convert
exactly. As Acu361's explorer does, the skin of the external genitalia under the
shorts is left out of the picture.
"""

import json
import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from body_frame import CX, H, K, SITE_CHANNEL, SOLE_Y, W, site_point, to_fig  # on the path from the line above

PX = 4  # image pixels per figure unit
SEEN = 0.006  # metres: a point is seen when nothing nearer the camera covers it by more than this
SIMPLIFY = 0.5  # figure units a simplified channel line may stray from Acu361's
SKIN = (0.16, 0.19, 0.23, 1)
SHORTS = (0.012, 0.03, 0.06, 1)
COVERED = ((-0.035, 0.035), (-0.115, 0.003), (0.72, 0.84))  # Blender x, y, z of the genitalia under the shorts


def load(path: Path) -> list[bpy.types.Object]:
    """Import a glTF file in millimetres and scale it to metres."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(path))
    objs = [o for o in bpy.data.objects if o not in before and o.type == "MESH"]
    for o in objs:
        o.matrix_world = Matrix.Scale(0.001, 4) @ o.matrix_world
    return objs


def uncovered(skin: bpy.types.Object) -> bpy.types.Object:
    """A copy of the skin for the picture, without the faces under the shorts."""
    shown = skin.copy()
    shown.data = skin.data.copy()
    bpy.context.scene.collection.objects.link(shown)
    bm = bmesh.new()
    bm.from_mesh(shown.data)
    m = shown.matrix_world

    def inside(v: bmesh.types.BMVert) -> bool:
        w = m @ v.co
        return all(lo < c < hi for c, (lo, hi) in zip(w, COVERED))

    bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(inside(v) for v in f.verts)], context="FACES")
    bm.to_mesh(shown.data)
    bm.free()
    return shown


def gl(p: list[float]) -> Vector:
    """Acu361 glTF millimetres to Blender metres."""
    return Vector((p[0] / 1000, -p[2] / 1000, p[1] / 1000))


def seen(p: Vector, view: str) -> bool:
    """Whether p is the first skin the camera's ray meets."""
    sign = -1 if view == "front" else 1
    origin = Vector((p.x, sign * 3.0, p.z))
    hit, loc, *_ = bpy.context.scene.ray_cast(bpy.context.view_layer.depsgraph, origin, (p - origin).normalized())
    return not hit or (loc - p).length < SEEN


def simplify(pts: list[tuple[float, float]]) -> list[tuple[float, float]]:
    """Ramer-Douglas-Peucker: keep the fewest vertices within SIMPLIFY of the line."""
    if len(pts) < 3:
        return pts
    (x0, y0), (x1, y1) = pts[0], pts[-1]
    length = math.hypot(x1 - x0, y1 - y0) or 1e-9
    dist = [abs((x1 - x0) * (y0 - y) - (x0 - x) * (y1 - y0)) / length for x, y in pts[1:-1]]
    i = max(range(len(dist)), key=dist.__getitem__)
    if dist[i] <= SIMPLIFY:
        return [pts[0], pts[-1]]
    return simplify(pts[: i + 2])[:-1] + simplify(pts[i + 1 :])


def figure_camera(scene: bpy.types.Scene) -> bpy.types.Object:
    """The scene's camera: orthographic, framing the whole figure's box."""
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    cam.data.type, cam.data.ortho_scale = "ORTHO", H / K
    cam.data.clip_start, cam.data.clip_end = 0.1, 10
    scene.collection.objects.link(cam)
    scene.camera = cam
    return cam


def aim(cam: bpy.types.Object, view: str) -> None:
    """Point the figure camera at the front or the back of the body."""
    cam.location = (0, (-1 if view == "front" else 1) * 3.0, (SOLE_Y - H / 2) / K)
    cam.rotation_euler = (math.radians(90), 0, 0 if view == "front" else math.radians(180))


def render(skin: bpy.types.Object, garment: list[bpy.types.Object], out: Path) -> None:
    """Write the front and back figures, framed on the figure's box."""
    scene = bpy.context.scene
    shown = uncovered(skin)
    skin.hide_render = True
    shown.color = SKIN
    for o in garment:
        o.color = SHORTS
    cam = figure_camera(scene)
    r = scene.render
    r.engine, r.resolution_x, r.resolution_y, r.film_transparent = "BLENDER_WORKBENCH", W * PX, H * PX, True
    r.image_settings.file_format, r.image_settings.color_mode, r.image_settings.quality = "WEBP", "RGBA", 82
    sh = scene.display.shading
    sh.light, sh.color_type = "STUDIO", "OBJECT"
    sh.show_object_outline, sh.object_outline_color = True, (0.45, 0.5, 0.56)
    sh.show_cavity, sh.cavity_type = True, "BOTH"
    for view in ("front", "back"):
        aim(cam, view)
        r.filepath = str(out / "img" / f"body-{view}.webp")
        bpy.ops.render.render(write_still=True)
    shown.hide_set(True)
    shown.hide_render = True
    for o in garment:
        o.hide_set(True)
    skin.hide_render = False
    bpy.context.view_layer.update()


def fig(p: Vector, view: str) -> tuple[float, float]:
    """Body position to figure (dx from the midline, y), rounded to a tenth of a unit."""
    x, y = to_fig(p.x, p.z, view)
    return round(x - CX, 1), round(y, 1)


def points(src: Path) -> dict:
    """Each point on the client's left (or the midline), in both views: [dx, y, seen]."""
    out = {}
    for p in json.loads((src / "points.json").read_text())["points"]:
        if p["side"] == "R":
            continue
        pos = gl(p["pos"])
        entry = {}
        for view in ("front", "back"):
            dx, y = fig(pos, view)
            entry[view] = [0 if p["side"] == "M" else abs(dx), y, int(seen(pos, view))]
        out[site_point(p["code"])] = entry
    return out


def channels(src: Path) -> dict:
    """Each channel's lines as each figure sees them, in the direction of the point numbers."""
    out = {}
    for code, m in json.loads((src / "meridians.json").read_text())["meridians"].items():
        views = {"front": [], "back": []}
        for side, segs in m["lines"].items():
            if side == "R":
                continue
            for seg in segs:
                for view, lines in views.items():
                    run = []
                    for q in seg["points"]:
                        pos = gl(q)
                        if seen(pos, view):
                            dx, y = fig(pos, view)
                            run.append((0 if side == "M" else dx, y))
                            continue
                        if len(run) > 2:
                            lines.append(simplify(run))
                        run = []
                    if len(run) > 2:
                        lines.append(simplify(run))
        out[SITE_CHANNEL.get(code, code)] = {v: [[list(p) for p in line] for line in ls] for v, ls in views.items()}
    return out


def main() -> None:
    """Render the figures and write the point and channel data."""
    src, garment_file, out = (Path(a) for a in sys.argv[sys.argv.index("--") + 1 :][:3])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    (skin,) = load(src / "skin.glb")
    garment = load(garment_file)
    render(skin, garment, out)
    pts, chs = points(src), channels(src)

    def dump(d: dict) -> str:
        return json.dumps(d, separators=(",", ":"))

    (out / "js" / "data" / "body-2d.js").write_text(
        "/*\n * Point positions and channel lines on the 2D body figure, made by tools/anatomy/render_2d.py\n"
        " * from Acu361 (https://github.com/Elwyn921/Acu361), CC BY-SA 4.0: the 361 WHO points as a panel of\n"
        " * acupuncturists placed them on the Z-Anatomy body. This file is an adaptation under the same license.\n"
        " * PT2D: point id -> {front, back: [dx from the midline, y, 1 if the view sees it]}, client's left side.\n"
        " * CH2D: channel code -> {front, back: [polyline of [dx, y]]}, in the direction of the point numbers;\n"
        " *   mirror dx for the other side.\n */\n"
        "window.Atlas = window.Atlas || {};\n"
        f"Atlas.PT2D = {dump(pts)};\n"
        f"Atlas.CH2D = {dump(chs)};\n"
    )
    print("RENDERED", len(pts), "points,", sum(len(ls) for c in chs.values() for ls in c.values()), "lines")


if __name__ == "__main__":
    main()
