"""
Export the skin and organ layers of the 3D viewer.

Run inside Blender (5.x). The skin layer needs only Acu361's files:

    blender -b --factory-startup --python tools/anatomy/export_body.py -- \
        skin temp/acu361 temp/acu361-site/garment.glb docs/models

The organ layer reads the Z-Anatomy file and BodyParts3D:

    blender -b --disable-autoexec temp/zanatomy/x/Z-Anatomy/Startup.blend \
        --python tools/anatomy/export_body.py -- organs temp/bp3d docs/models

skin.glb is Acu361's skin of the Z-Anatomy body (CC BY-SA 4.0), without the faces under
the shorts, with the shorts from Acu361's explorer (MIT). organs.glb is the Z-Anatomy
organs (CC BY-SA 4.0) and, where Z-Anatomy has none or its model is non-commercial (the
kidney is CC BY-NC), organs from BodyParts3D (CC BY 4.0), which Z-Anatomy is built on.
temp/bp3d holds BodyParts3D 4.0's "partof" OBJ files in obj/partof_BP3D_4.0_obj_99/ and
its element list in dl/partof_element_parts.txt; docs/models/README.md says where to get
them. Each organ node carries its body system as the glTF extra "system".
"""

import json
import re
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from render_2d import load, uncovered  # on the path from the line above

BUDGET = {"skin": 40_000, "organs": 90_000}
MIN_TRIS = 240

VISCERAL = "8: Visceral systems"
NERVOUS = "7: Nervous system & Sense organs"
# Z-Anatomy subcollection -> body system, for the organs it has.
SYSTEMS = {
    "Digestive system": "digestive",
    "Digestive canal": "digestive",
    "Lungs": "respiratory",
    "Bronchi": "respiratory",
    "Urinary system": "urinary",
    "Endocrine glands": "endocrine",
    "Genital systems'": "genital",
}
# Kidney and renal parts: Z-Anatomy's kidney model is CC BY-NC, so they come from BodyParts3D.
# The rest would cover the organs under them (pleura, omentum, mesenteries) or repeat them (liver segments).
SKIP = re.compile(r"kidney|\brenal|pleura|omentum|meso|segment of liver|taenia|mucosa|gingiva", re.I)
# The heart's four chambers, and the lymphoid organs, from their own systems.
EXTRA = {
    "Left atrium": "heart",
    "Right atrium": "heart",
    "Left ventricle": "heart",
    "Right ventricle": "heart",
    "Spleen": "lymphoid",
    "Left lobe of thymus": "lymphoid",
    "Right lobe of thymus": "lymphoid",
}
# BodyParts3D concept name -> (node name, system). Its file and Z-Anatomy's share one body.
BP3D = {
    "right kidney": ("Kidney.r", "urinary"),
    "left kidney": ("Kidney.l", "urinary"),
    "right ureter": ("Ureter.r", "urinary"),
    "left ureter": ("Ureter.l", "urinary"),
    "urethra": ("Urethra", "urinary"),
    "esophagus": ("Oesophagus", "digestive"),
    "jejunum": ("Jejunum", "digestive"),
    "ileum": ("Ileum", "digestive"),
    "cecum": ("Cecum", "digestive"),
    "rectum": ("Rectum", "digestive"),
}
# A part both files have, used to line BodyParts3D up on Z-Anatomy.
ANCHOR = ("right adrenal gland", "Suprarenal gland.r")
# Z-Anatomy's own kidney, used only to check that fit; it is never exported.
CHECK = ("right kidney", "Kidney.r")
FIT_MM = 2.0

MAIN = re.compile(r"\.(l|r|j)$")
SUFFIX = re.compile(r"\.\w+$")


def tris(o: bpy.types.Object) -> int:
    """Triangle count of a mesh object."""
    return sum(len(p.vertices) - 2 for p in o.data.polygons)


def centroid(o: bpy.types.Object) -> Vector:
    """Mean of a mesh's vertices in world space."""
    vs = [o.matrix_world @ v.co for v in o.data.vertices]
    return sum(vs, Vector()) / len(vs)


def whole(name: str) -> bool:
    """A whole structure: left, right or joined midline, or a midline part with no suffix."""
    return bool(MAIN.search(name)) or not SUFFIX.search(name)


def za_organs() -> list[tuple[bpy.types.Object, str, str]]:
    """The Z-Anatomy organs to keep, with their names and body systems."""
    out = []
    for o in bpy.data.objects:
        if o.type != "MESH" or not o.data.polygons or not whole(o.name):
            continue
        cols = {c.name for c in o.users_collection}
        if o.name in EXTRA:
            out.append((o, o.name, EXTRA[o.name]))
        elif VISCERAL in cols and NERVOUS not in cols and not SKIP.search(o.name):
            system = next((SYSTEMS[c] for c in cols if c in SYSTEMS), None)
            if system:
                out.append((o, o.name, system))
    return out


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


def organs(root: Path) -> list[tuple[bpy.types.Object, str, str]]:
    """Z-Anatomy's organs plus BodyParts3D's, lined up on the anchor part and fit-checked."""
    files = bp3d_files(root)
    scale = Matrix.Scale(0.001, 4)
    anchor = bp3d_part(files[ANCHOR[0]], scale)
    place = Matrix.Translation(centroid(bpy.data.objects[ANCHOR[1]]) - centroid(anchor)) @ scale
    check = bp3d_part(files[CHECK[0]], place)
    off = (centroid(check) - centroid(bpy.data.objects[CHECK[1]])).length * 1000
    if off > FIT_MM:
        raise SystemExit(f"BodyParts3D {CHECK[0]} sits {off:.1f} mm from Z-Anatomy's; the files don't line up")
    print(f"FIT {CHECK[0]}: {off:.2f} mm")
    picked = za_organs()
    for name, (node, system) in BP3D.items():
        picked.append((bp3d_part(files[name], place), node, system))
    return picked


def skin(src: Path, garment_file: Path) -> list[tuple[bpy.types.Object, str, str]]:
    """Acu361's skin without the faces under the shorts, and the shorts."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    (whole_skin,) = load(src / "skin.glb")
    shown = uncovered(whole_skin)
    shorts = load(garment_file)
    return [(shown, "Skin", "skin")] + [(o, f"Shorts {k}" if k else "Shorts", "shorts") for k, o in enumerate(shorts)]


def export(picked: list[tuple[bpy.types.Object, str, str]], layer: str, out_dir: Path) -> None:
    """Name and simplify the picked objects to the layer's budget, and write <layer>.glb and <layer>.json."""
    keep = {o.name for o, _, _ in picked}
    for o in list(bpy.data.objects):
        if o.name not in keep:
            bpy.data.objects.remove(o, do_unlink=True)
    # Named only now, once the objects they replace (Z-Anatomy's kidney, the unclipped skin) are gone.
    for o, name, _ in picked:
        o.name = name
    total = sum(tris(o) for o, _, _ in picked)
    ratio = min(1.0, BUDGET[layer] / total)
    records = []
    for o, _, system in picked:
        t = tris(o)
        r = 1.0 if t <= MIN_TRIS else max(ratio, MIN_TRIS / t)
        if r < 1.0:
            o.modifiers.new("simplify", "DECIMATE").ratio = r
        o["system"] = system
        o.hide_set(False)
        o.hide_viewport = False
        o.select_set(True)
        records.append({"name": o.name, "system": system, "tris": t, "ratio": round(r, 4)})
    bpy.ops.export_scene.gltf(
        filepath=str(out_dir / f"{layer}.glb"),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_extras=True,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=7,
        export_materials="NONE",
        export_normals=False,
        export_texcoords=False,
    )
    (out_dir / f"{layer}.json").write_text(json.dumps(records, indent=0))
    print(f"EXPORTED {layer}: {len(records)} parts, {total} source triangles, ratio {ratio:.3f}")


def main() -> None:
    """Export the layer named on the command line."""
    args = sys.argv[sys.argv.index("--") + 1 :]
    layer = args[0]
    if layer == "skin":
        src, garment_file, out_dir = (Path(a) for a in args[1:4])
        export(skin(src, garment_file), layer, out_dir)
    elif layer == "organs":
        root, out_dir = Path(args[1]), Path(args[2])
        export(organs(root), layer, out_dir)
    else:
        raise SystemExit(f"unknown layer {layer!r}; expected skin or organs")


if __name__ == "__main__":
    main()
