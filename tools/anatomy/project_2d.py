"""
Lift the 2D figure's points, channels, kata regions and kata back lines onto the 3D body.

Run inside Blender (5.x) on the Z-Anatomy file, scripts in the .blend disabled:

    node tools/anatomy/dump_2d.mjs > temp/proj/input.json
    blender -b --disable-autoexec temp/zanatomy/x/Z-Anatomy/Startup.blend \
        --python tools/anatomy/project_2d.py -- temp/proj/input.json docs/js/data/body-3d.js temp/acu361 [render_prefix]

How it works: the WHO points and the channel lines are Acu361's positions on the skin
(temp/acu361 holds its points.json and meridians.json), moved to the nearest muscle or
bone surface, which is what the 3D viewer shows. Everything else on the 2D figure (the
extra points, the kata regions and back lines) converts exactly to the body through the
figure's frame (body_frame.py), and a ray cast from in front of (or behind) the body
finds the muscle or bone surface there.

Output coordinates are glTF's (y up, metres), matching docs/models: Blender's
(x, y, z) becomes (x, z, -y).
"""

import json
import math
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).resolve().parent))
from body_frame import (
    CX,
    SITE_CHANNEL,
    from_fig,
    who_point,
)  # importable once the line above puts this folder on the path
from export_models import select

STEP = 3  # 2D units between kata line samples (about 8 mm on the body)
LIFT = 0.002  # metres a channel line floats above the surface so it isn't hidden in it
GAP = 0.04  # metres: a channel sample farther than this from any muscle or bone breaks the line


def build_bvh() -> BVHTree:
    """One ray-cast tree over the bones and muscles the web models show."""
    co, faces = [], []
    for layer in ("bones", "muscles"):
        for o, _ in select(layer):
            base = len(co)
            m = o.matrix_world
            co.extend(m @ v.co for v in o.data.vertices)
            faces.extend([base + i for i in p.vertices] for p in o.data.polygons)
    return BVHTree.FromPolygons(co, faces)


def cast(bvh: BVHTree, view: str, xz: tuple[float, float]) -> tuple[Vector, Vector] | None:
    """Surface point and outward normal at (x, z), seen from the front or back.

    Points near the body's outline can land just off the 3D silhouette, so a miss
    retries at growing offsets in every direction, up to 4.5 cm.
    """
    sign = -1 if view == "front" else 1
    offsets = [(0.0, 0.0)] + [
        (r * math.cos(a), r * math.sin(a))
        for r in (0.005, 0.01, 0.02, 0.03, 0.045)
        for a in (i * math.pi / 6 for i in range(12))
    ]
    for ox, oz in offsets:
        origin = Vector((xz[0] + ox, sign * 3.0, xz[1] + oz))
        hit, normal, _, _ = bvh.ray_cast(origin, Vector((0, -sign, 0)))
        if hit is not None:
            if normal.y * sign < 0:
                normal = -normal
            return hit, normal
    return None


def gl(v: Vector) -> list[float]:
    """Blender (x, y, z) to glTF (x, z, -y), rounded to a millimetre."""
    return [round(v.x, 4), round(v.z, 4), round(-v.y, 4)]


def sample(path: list[list[float]]) -> list[tuple[float, float]]:
    """Points every STEP units along a 2D polyline."""
    out = []
    for (x0, y0), (x1, y1) in zip(path, path[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) // STEP))
        out.extend((x0 + (x1 - x0) * t / n, y0 + (y1 - y0) * t / n) for t in range(n))
    out.append(tuple(path[-1]))
    return out


def acu(p: list[float]) -> Vector:
    """Acu361 glTF millimetres to Blender metres."""
    return Vector((p[0] / 1000, -p[2] / 1000, p[1] / 1000))


def surface(bvh: BVHTree, p: Vector) -> tuple[Vector, Vector, float]:
    """The nearest muscle or bone surface to a skin position, its outward normal, and how far it is."""
    loc, normal, _, dist = bvh.find_nearest(p)
    if (p - loc).dot(normal) < 0:
        normal = -normal
    return loc, normal, dist


def mirror(v: list[float]) -> list[float]:
    """A glTF position (and normal) on the other side of the body."""
    return [-c if i % 3 == 0 else c for i, c in enumerate(v)]


def main() -> None:
    """Project everything in the input JSON and write the site data file."""
    args = sys.argv[sys.argv.index("--") + 1 :]
    data = json.loads(Path(args[0]).read_text())
    src = Path(args[2])
    who = {p["id"]: p for p in json.loads((src / "points.json").read_text())["points"]}
    bvh = build_bvh()
    misses = []

    def lift(view: str, x2d: float, y: float) -> tuple[Vector, Vector] | None:
        return cast(bvh, view, from_fig(x2d, y, view))

    points = {}
    for p in data["points"]:
        code = who_point(p["id"])
        if p["who"]:
            # One entry per side, the figure's own side first, as for the other points.
            at = who.get(code + "_L") or who[code + "_M"]
            loc, normal, _ = surface(bvh, acu(at["pos"]))
            left = gl(loc) + [round(c, 3) for c in gl(normal)]
            out = [left, mirror(left)] if p["bilateral"] else [left]
            points[p["id"]] = out if p["v"] == "front" or not p["bilateral"] else out[::-1]
            continue
        sides = (1, -1) if p["bilateral"] and p["dx"] else (1,)
        out = []
        for s in sides:
            r = lift(p["v"], CX + s * p["dx"], p["y"])
            if r is None:
                misses.append(f"{p['id']} side {s}")
                continue
            out.append(gl(r[0]) + [round(c, 3) for c in gl(r[1])])
        points[p["id"]] = out

    channels = {}
    for code, m in json.loads((src / "meridians.json").read_text())["meridians"].items():
        lines = []
        for segs in m["lines"].values():
            for seg in segs:
                # A sample far from the muscles and bones breaks the line, so it never cuts across a gap.
                line = []
                for q in seg["points"][::2]:
                    loc, normal, dist = surface(bvh, acu(q))
                    if dist <= GAP:
                        line.append(gl(loc + normal * LIFT))
                        continue
                    if len(line) > 1:
                        lines.append(line)
                    line = []
                if len(line) > 1:
                    lines.append(line)
        channels[SITE_CHANNEL.get(code, code)] = lines

    # The kata back lines run down both sides of the spine on the back figure.
    kata_lines = []
    for k in data["kataLines"]:
        lines = []
        for s in (1, -1):
            hits = [lift("back", CX + s * dx, y) for dx, y in sample(k["path"])]
            line = [gl(r[0] + r[1] * LIFT) for r in hits if r is not None]
            if len(line) > 1:
                lines.append(line)
        kata_lines.append({"n": k["n"], "lines": lines})

    regions = {}
    for key, (x, y, w, h) in data["regions"].items():
        regions[key] = {}
        for view in ("front", "back"):
            c = from_fig(x + w / 2, y + h / 2, view)
            corner = from_fig(x, y, view)
            hit = cast(bvh, view, c)
            depth = -hit[0].y if hit else 0.0
            regions[key][view] = [
                round(c[0], 3),
                round(c[1], 3),
                round(depth, 3),
                round(math.hypot(c[0] - corner[0], c[1] - corner[1]), 3),
            ]

    Path(args[1]).write_text(
        "/*\n * 3D positions for the 2D figure's points, channels, kata regions and back lines, made by\n"
        " * tools/anatomy/project_2d.py. Coordinates are glTF (y up, metres), matching docs/models.\n"
        " * P3D: point id -> [[x, y, z, nx, ny, nz], ...] (one entry per side; n is the outward normal).\n"
        " * CH3D: channel code -> list of polylines, in the direction of primary flow. The WHO points and\n"
        " * the channels are Acu361's (CC BY-SA 4.0), moved onto the muscles and bones.\n"
        " * REG3D: region key -> {front, back: [x, y, z, radius]} for framing the camera.\n"
        " * KATA3D: the kata back lines, [{n, lines: [polyline per side]}], top to bottom.\n */\n"
        "window.Atlas = window.Atlas || {};\n"
        f"Atlas.P3D = {json.dumps(points, separators=(',', ':'))};\n"
        f"Atlas.CH3D = {json.dumps(channels, separators=(',', ':'))};\n"
        f"Atlas.REG3D = {json.dumps(regions, separators=(',', ':'))};\n"
        f"Atlas.KATA3D = {json.dumps(kata_lines, separators=(',', ':'))};\n"
    )
    print(
        f"PROJECTED {sum(len(v) for v in points.values())} point positions, "
        f"{sum(len(v) for v in channels.values())} channel lines, {len(regions)} regions; misses: {misses}"
    )
    if len(args) > 3:
        render(args[3], points, channels)


def render(prefix: str, points: dict, channels: dict) -> None:
    """Check renders: muscles and bones, with points as dots and channels as lines."""
    keep = {o.name for layer in ("bones", "muscles") for o, _ in select(layer)}
    scn = bpy.data.scenes.new("check")
    for name in keep:
        o = bpy.data.objects[name]
        o.color = (
            (0.93, 0.89, 0.8, 1)
            if "1: Skeletal system" in {c.name for c in o.users_collection}
            else (0.72, 0.3, 0.27, 1)
        )
        o.hide_render = False
        scn.collection.objects.link(o)
    mesh = bpy.data.meshes.new("pts")
    co = [Vector((p[0], -p[2], p[1])) for entries in points.values() for p in entries]
    mesh.from_pydata(co, [], [])
    dots = bpy.data.objects.new("pts", mesh)
    scn.collection.objects.link(dots)
    sph = bpy.data.meshes.new("s")
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=0.011)
    bm.to_mesh(sph)
    inst = bpy.data.objects.new("s", sph)
    inst.color = (0.1, 0.2, 0.9, 1)
    scn.collection.objects.link(inst)
    inst.parent = dots
    dots.instance_type = "VERTS"
    for code, lines in channels.items():
        for i, line in enumerate(lines):
            cu = bpy.data.curves.new(f"{code}{i}", "CURVE")
            cu.dimensions, cu.bevel_depth = "3D", 0.0018
            sp = cu.splines.new("POLY")
            sp.points.add(len(line) - 1)
            for j, q in enumerate(line):
                sp.points[j].co = (q[0], -q[2], q[1], 1)
            ob = bpy.data.objects.new(f"{code}{i}", cu)
            ob.color = (0.15, 0.75, 0.3, 1)
            scn.collection.objects.link(ob)
    cd = bpy.data.cameras.new("c")
    cd.type, cd.ortho_scale, cd.clip_end = "ORTHO", 1.85, 100
    cam = bpy.data.objects.new("cam", cd)
    scn.collection.objects.link(cam)
    scn.camera = cam
    r = scn.render
    r.engine, r.resolution_x, r.resolution_y = "BLENDER_WORKBENCH", 700, 1400
    scn.display.shading.light, scn.display.shading.color_type = "STUDIO", "OBJECT"
    for view, sign in (("front", -1), ("back", 1)):
        cam.location = (0, sign * 10, 0.86)
        cam.rotation_euler = (math.radians(90), 0, math.radians(0 if sign < 0 else 180))
        r.filepath = f"{prefix}_{view}.png"
        bpy.ops.render.render(write_still=True, scene=scn.name)


if __name__ == "__main__":
    main()
