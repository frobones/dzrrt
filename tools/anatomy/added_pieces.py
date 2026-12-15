"""
Pieces the 3D models need that Z-Anatomy lacks or misplaces, added to its open file.

export_models.py calls these before it picks a layer, so each piece is named and filed like
Z-Anatomy's own. bp3d_files() and bp3d_part() read BodyParts3D's files for export_body.py too.

- add_touch_areas(): the insertion areas in TOUCH, which Z-Anatomy leaves out, taken as the bone's
  own surface where the muscle's mesh lies against it.
- swap_retinaculum(): BodyParts3D's flexor retinaculum (CC BY 4.0) in place of Z-Anatomy's, which wraps
  the ends of the forearm bones. Z-Anatomy poses the hand differently, so it is lined up on the carpal
  bones both files have.
"""

from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

# New insertion area -> (the muscle, the bone it inserts on).
TOUCH = {"Gluteus minimus muscle.el": ("Gluteus minimus muscle.l", "Femur.l")}
# Bone within this far (metres) of the muscle counts as touched. At 2 mm the areas this finds for gluteus
# medius and piriformis center within 3 mm of the ones Z-Anatomy has.
TOUCHING = 0.002

BP3D_ROOT = Path(__file__).resolve().parents[2] / "temp" / "bp3d"
RETINACULUM = "Flexor retinaculum of wrist"
# BodyParts3D's right carpal bones -> Z-Anatomy's.
CARPALS = {
    f"right {b}": f"{z} bone.r"
    for b, z in (
        ("scaphoid", "Scaphoid"),
        ("lunate", "Lunate"),
        ("triquetral", "Triquetrum"),
        ("pisiform", "Pisiform"),
        ("trapezium", "Trapezium"),
        ("trapezoid", "Trapezoid"),
        ("capitate", "Capitate"),
        ("hamate", "Hamate"),
    )
}
FIT = 0.002  # metres: how far any carpal bone may sit from its counterpart once lined up
MIRROR = Matrix.Diagonal((-1, 1, 1, 1))


def centroid(o: bpy.types.Object) -> Vector:
    """Mean of a mesh's vertices in world space."""
    vs = [o.matrix_world @ v.co for v in o.data.vertices]
    return sum(vs, Vector()) / len(vs)


def bp3d_files(root: Path) -> dict[str, list[Path]]:
    """BodyParts3D concept name -> its element OBJ files."""
    files: dict[str, list[Path]] = {}
    rows = (root / "dl" / "partof_element_parts.txt").read_text().splitlines()[1:]
    for row in rows:
        _, name, element = row.split("\t")
        files.setdefault(name, []).append(root / "obj" / "partof_BP3D_4.0_obj_99" / f"{element}.obj")
    return files


def bp3d_part(paths: list[Path], place: Matrix) -> bpy.types.Object:
    """Import a BodyParts3D part's OBJ files as one object, placed on the Z-Anatomy body."""
    before = set(bpy.data.objects)
    for p in paths:
        bpy.ops.wm.obj_import(filepath=str(p), forward_axis="Y", up_axis="Z")
    new = [o for o in bpy.data.objects if o not in before]
    bpy.ops.object.select_all(action="DESELECT")
    for o in new:
        o.select_set(True)
    bpy.context.view_layer.objects.active = new[0]
    if len(new) > 1:
        bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    o.matrix_world = place @ o.matrix_world
    return o


def file_under(o: bpy.types.Object, name: str, collections: list) -> None:
    """Name a new piece and put it in these collections only."""
    o.name = name
    if o.name != name:
        raise SystemExit(f"The model already has an object named {name}")
    for c in list(o.users_collection):
        c.objects.unlink(o)
    for c in collections:
        c.objects.link(o)


def add_touch_areas(collection: str) -> None:
    """Add each TOUCH area to a collection: the largest patch of the bone the muscle lies against."""
    for name, (muscle, bone) in TOUCH.items():
        m, b = bpy.data.objects[muscle], bpy.data.objects[bone]
        near = BVHTree.FromPolygons(
            [m.matrix_world @ v.co for v in m.data.vertices], [tuple(p.vertices) for p in m.data.polygons]
        )
        area = b.copy()
        area.data = b.data.copy()
        area.parent = None
        area.matrix_world = b.matrix_world.copy()
        file_under(area, name, [bpy.data.collections[collection]])
        bm = bmesh.new()
        bm.from_mesh(area.data)
        left = {
            f for f in bm.faces if near.find_nearest(b.matrix_world @ f.calc_center_median(), TOUCHING)[0] is not None
        }
        patches = []
        while left:
            patch, edge = set(), [left.pop()]
            while edge:
                f = edge.pop()
                patch.add(f)
                beside = {g for e in f.edges for g in e.link_faces} & left
                left -= beside
                edge.extend(beside)
            patches.append(patch)
        if not patches:
            raise SystemExit(f"{muscle} doesn't touch {bone}")
        keep = max(patches, key=lambda p: sum(f.calc_area() for f in p))
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f not in keep], context="FACES")
        bm.to_mesh(area.data)
        bm.free()
        bpy.context.view_layer.update()
        print(f"TOUCH {name}: {len(keep)} faces around {[round(c, 3) for c in centroid(area)]}")


def line_up(pairs: list[tuple[Vector, Vector]]) -> Matrix:
    """The turn and shift that best carries each first point onto its second (Kabsch)."""
    p, q = (np.array([pair[i] for pair in pairs]) for i in (0, 1))
    u, _, vt = np.linalg.svd((p - p.mean(0)).T @ (q - q.mean(0)))
    turn = vt.T @ np.diag([1, 1, np.sign(np.linalg.det(vt.T @ u.T))]) @ u.T
    out = Matrix(turn.tolist()).to_4x4()
    out.translation = Vector(q.mean(0) - turn @ p.mean(0))
    return out


def swap_retinaculum() -> None:
    """Replace Z-Anatomy's flexor retinaculum of the wrist with BodyParts3D's, mirrored for the left."""
    files, scale = bp3d_files(BP3D_ROOT), Matrix.Scale(0.001, 4)
    pairs = []
    for theirs, ours in CARPALS.items():
        o = bp3d_part(files[theirs], scale)
        pairs.append((centroid(o), centroid(bpy.data.objects[ours])))
        bpy.data.objects.remove(o, do_unlink=True)
    place = line_up(pairs)
    off = max((place @ a - b).length for a, b in pairs)
    if off > FIT:
        raise SystemExit(f"BodyParts3D's carpal bones sit up to {off * 1000:.1f} mm from Z-Anatomy's")
    print(f"FIT carpal bones: within {off * 1000:.2f} mm")
    for side in "rl":
        name = f"{RETINACULUM}.{side}"
        collections = list(bpy.data.objects[name].users_collection)
        bpy.data.objects.remove(bpy.data.objects[name], do_unlink=True)
        o = bp3d_part(files["flexor retinaculum of right wrist"], place @ scale)
        if side == "l":
            o.matrix_world = MIRROR @ o.matrix_world
        file_under(o, name, collections)
    bpy.context.view_layer.update()
