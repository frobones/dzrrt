"""
Export web-ready 3D anatomy models from the Z-Anatomy Blender file.

Run inside Blender (5.x), with scripts in the .blend disabled:

    blender -b --disable-autoexec temp/zanatomy/x/Z-Anatomy/Startup.blend \
        --python tools/anatomy/export_models.py -- <layer> <out_dir>

<layer> is one of: bones, muscles, joints, attach. Each run writes <layer>.glb
(Draco-compressed, simplified) and <layer>.json (one record per exported part).

Z-Anatomy is CC BY-SA 4.0 and built on BodyParts3D (CC BY 4.0); see the license
exception in AGENTS.md. Its non-commercial parts (inner ear, kidney) are never in
these collections, and the nervous-system collection is excluded outright.

Z-Anatomy models each hip bone as one mesh but paints the ilium, ischium and pubis
in three bone materials. split_hip() cuts it into those three pieces.

A few of its left and right pieces sit on the other side of the body. own_side()
mirrors them back, and the script stops if any piece still ends up on the wrong side.
A few attachment surfaces exist on one side only; add_twins() mirrors those across.
The muscles layer takes the wrist's flexor retinaculum from BodyParts3D, whose files it reads in
temp/bp3d (see export_body.py), and the attach layer gains the gluteus minimus insertion, worked
out from where the muscle meets the femur; see added_pieces.py.
attach.json also lists the bones each attachment surface lies on, for map_muscles.py.
"""

import json
import re
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, str(Path(__file__).resolve().parent))
from added_pieces import add_touch_areas, swap_retinaculum  # on the path from the line above

SKELETAL = "1: Skeletal system"
MUSCULAR = "4: Muscular system"
JOINTS = "3: Joints"
INSERTIONS = "2: Muscular insertions"
NERVOUS = "7: Nervous system & Sense organs"
SUPERFICIAL = "Superficial muscles"

# Collections that also sit inside the muscular system but are not muscle.
MUSCLE_SKIP_COLS = {"Bursae", "Tendon sheaths", "Fascia", NERVOUS}
# The iliotibial tract lives in Fascia but matters for the Gall Bladder channel, so it is kept.
MUSCLE_KEEP_NAMES = ("iliotibial tract",)

# Target triangle budget per layer; every part is simplified by the same ratio,
# but small parts keep at least MIN_TRIS so they don't collapse.
BUDGET = {"bones": 160_000, "muscles": 320_000, "joints": 40_000, "attach": 30_000}
MIN_TRIS = 240

# The hip bone's materials -> the bone each one paints. Its joint surfaces are painted "Cartilage" instead.
HIP_PARTS = {"Bone-6": "Ilium", "Bone-7": "Ischium", "Bone-1": "Pubis"}
HIP_CARTILAGE = "Cartilage"

# A piece whose center is this far (metres) past the midline is on the wrong side; midline pieces rest within it.
OFF_SIDE = 0.0005
# An attachment surface is cut from its bone's own surface, so its points lie within this (metres) of that bone.
ON_BONE = 0.003

MAIN = re.compile(r"\.(l|r|j)$")  # whole structures: left, right, or midline (joined)
ATTACH = re.compile(r"\.([oe])\d*([lr])$")  # origin (o) and insertion/end (e) surfaces
SUFFIX = re.compile(r"\.\w+$")  # any other suffix marks labels and helper meshes


def cols(o: "bpy.types.Object") -> set[str]:
    """Names of the collections an object belongs to."""
    return {c.name for c in o.users_collection}


def tris(o: "bpy.types.Object") -> int:
    """Triangle count of a mesh object."""
    return sum(len(p.vertices) - 2 for p in o.data.polygons)


def split_hip() -> None:
    """Replace each "Hip bone" mesh with an ilium, an ischium and a pubis, cut along its painted borders."""
    for side in "lr":
        hip = bpy.data.objects[f"Hip bone.{side}"]
        paint = [m.name for m in hip.data.materials]
        if set(paint) != {*HIP_PARTS, HIP_CARTILAGE}:
            raise SystemExit(f"{hip.name}: expected materials {[*HIP_PARTS, HIP_CARTILAGE]}, found {paint}")
        polys = hip.data.polygons
        owner = {p.index: HIP_PARTS[paint[p.material_index]] for p in polys if paint[p.material_index] in HIP_PARTS}
        bone_faces = [(polys[i].center.copy(), part) for i, part in owner.items()]
        # Cartilage goes to the nearest bone, which shares the hip socket's between all three.
        for p in polys:
            if p.index not in owner:
                owner[p.index] = min(bone_faces, key=lambda f: (f[0] - p.center).length_squared)[1]
        for part in HIP_PARTS.values():
            piece = hip.copy()
            piece.data = hip.data.copy()
            piece.name = f"{part}.{side}"
            if piece.name != f"{part}.{side}":
                raise SystemExit(f"The model already has an object named {part}.{side}")
            bm = bmesh.new()
            bm.from_mesh(piece.data)
            bm.faces.ensure_lookup_table()
            bmesh.ops.delete(bm, geom=[bm.faces[i] for i, o in owner.items() if o != part], context="FACES")
            bm.to_mesh(piece.data)
            bm.free()
            for c in hip.users_collection:
                c.objects.link(piece)
        bpy.data.objects.remove(hip, do_unlink=True)


def select(layer: str) -> list[tuple["bpy.types.Object", dict]]:
    """Return (object, record) pairs for one layer."""
    out = []
    for o in bpy.data.objects:
        if o.type != "MESH":
            continue
        c, n = cols(o), o.name
        if NERVOUS in c:
            continue
        if layer == "attach":
            m = ATTACH.search(n)
            if INSERTIONS in c and m:
                out.append((o, {"kind": "origin" if m.group(1) == "o" else "insertion", "side": m.group(2)}))
            continue
        # Midline structures (spine, sternum, skull, diaphragm) carry no suffix at all.
        m = MAIN.search(n)
        if m:
            side = m.group(1)
        elif not SUFFIX.search(n):
            side = "m"
        else:
            continue
        rec = {"side": side}
        if layer == "bones" and SKELETAL in c:
            out.append((o, rec))
        elif layer == "joints" and JOINTS in c:
            out.append((o, rec))
        elif layer == "muscles" and MUSCULAR in c:
            keep = any(k in n.lower() for k in MUSCLE_KEEP_NAMES)
            if c & MUSCLE_SKIP_COLS and not keep:
                continue
            rec["superficial"] = SUPERFICIAL in c
            out.append((o, rec))
    return out


def strays(picked: list) -> list["bpy.types.Object"]:
    """The pieces named for one side of the body that sit on the other. The client's left is +x."""
    out = []
    for o, rec in picked:
        x = sum((o.matrix_world @ Vector(c)).x for c in o.bound_box) / 8
        if (rec["side"] == "l" and x < -OFF_SIDE) or (rec["side"] == "r" and x > OFF_SIDE):
            out.append(o)
    return out


def own_side(picked: list) -> None:
    """Free each piece from its parent where it stands, then mirror any that sit on the wrong side."""
    for o, world in [(o, o.matrix_world.copy()) for o, _ in picked]:
        o.parent = None  # parents are outside the layer, and deleting one would move its children
        o.matrix_world = world
    bpy.context.view_layer.update()
    for o in strays(picked):
        o.matrix_world = Matrix.Diagonal((-1, 1, 1, 1)) @ o.matrix_world


def add_twins(picked: list) -> list:
    """The pieces plus a mirrored copy of each one the model gives on a single side."""
    names, out = {o.name for o, _ in picked}, list(picked)
    for o, rec in picked:
        if rec["side"] not in "lr":
            continue
        other = "r" if rec["side"] == "l" else "l"
        name = o.name[:-1] + other
        if name in names:
            continue
        twin = o.copy()
        twin.name = name
        for c in o.users_collection:
            c.objects.link(twin)
        twin.matrix_world = Matrix.Diagonal((-1, 1, 1, 1)) @ o.matrix_world
        out.append((twin, {**rec, "side": other}))
    return out


def note_bones(picked: list) -> None:
    """Add to each attachment surface's record the bones that at least a tenth of its points lie on."""
    trees = []
    for b, _ in select("bones"):
        co = [b.matrix_world @ v.co for v in b.data.vertices]
        trees.append((b.name, BVHTree.FromPolygons(co, [tuple(p.vertices) for p in b.data.polygons])))
    for o, rec in picked:
        pts = [o.matrix_world @ v.co for v in o.data.vertices]
        rec["on"] = [
            n for n, t in trees if sum(t.find_nearest(p, ON_BONE)[0] is not None for p in pts) * 10 >= len(pts)
        ]
        if not rec["on"]:
            print(f"OFF BONE {o.name}")


def main() -> None:
    """Export one layer, chosen on the command line, to <out_dir>/<layer>.glb and .json."""
    layer, out_dir = sys.argv[-2], sys.argv[-1]
    if layer not in BUDGET:
        raise SystemExit(f"unknown layer {layer!r}; expected one of {sorted(BUDGET)}")
    if layer in ("bones", "attach"):
        split_hip()
    if layer == "attach":
        add_touch_areas(INSERTIONS)
    if layer == "muscles":
        swap_retinaculum()
    picked = select(layer)
    own_side(picked)
    if layer == "attach":
        picked = add_twins(picked)
        bpy.context.view_layer.update()
        note_bones(picked)
    keep = {o.name for o, _ in picked}
    # Remove everything else so the exporter sees only this layer.
    for o in list(bpy.data.objects):
        if o.name not in keep:
            bpy.data.objects.remove(o, do_unlink=True)
    bpy.context.view_layer.update()
    if off := strays(picked):
        raise SystemExit(f"{layer}: on the wrong side of the body: {sorted(o.name for o in off)}")
    total = sum(tris(o) for o, _ in picked)
    ratio = min(1.0, BUDGET[layer] / total) if total else 1.0
    records = []
    for o, rec in picked:
        t = tris(o)
        # Simplifying the hip's pieces one by one would open gaps along their shared borders.
        whole = o.name.split(".")[0] in HIP_PARTS.values()
        r = 1.0 if whole or t <= MIN_TRIS else max(ratio, MIN_TRIS / t)
        if r < 1.0:
            o.modifiers.new("simplify", "DECIMATE").ratio = r
        o.hide_set(False)
        o.hide_viewport = False
        o.select_set(True)
        records.append({"name": o.name, "tris": t, "ratio": round(r, 4), **rec})
    bpy.ops.export_scene.gltf(
        filepath=f"{out_dir}/{layer}.glb",
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=7,
        export_materials="NONE",
        export_normals=False,
        export_texcoords=False,
    )
    with open(f"{out_dir}/{layer}.json", "w") as fh:
        json.dump(records, fh, indent=0)
    print(f"EXPORTED {layer}: {len(records)} parts, {total} source triangles, ratio {ratio:.3f}")


if __name__ == "__main__":
    main()
