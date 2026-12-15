"""
Export the skin, organ and sinew territory layers of the 3D viewer.

Run inside Blender (5.x). The skin layer needs only Acu361's files:

    blender -b --factory-startup --python tools/anatomy/export_body.py -- \
        skin temp/acu361 temp/acu361-site/garment.glb docs/models

The sinew layer, also from Acu361's files alone, writes the 2D figures' masks of the same
territories to docs/img as well:

    blender -b --factory-startup --python tools/anatomy/export_body.py -- \
        sinew temp/acu361 temp/acu361-site/garment.glb docs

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

sinew.glb is the course's four sinew channel groups (Meridian Theory pt 2 slides; Handbook
3.27-3.28) as areas of Acu361's skin (CC BY-SA 4.0): the skin within SINEW_REACH of a group's
channels, the leg yin channels cut at the lower abdomen and the leg yang channels' run up the trunk
left out, so each group shows where it lies on the limb and where it ends. Each node's "system" extra is its
group. docs/img/sinew-<group>-<view>.png are the same areas as the 2D figures see them, as
white-on-black masks framed like the body pictures.
"""

import json
import re
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

sys.path.insert(0, str(Path(__file__).resolve().parent))
from body_frame import H, W  # on the path from the line above
from render_2d import aim, figure_camera, gl, load, uncovered

BUDGET = {"skin": 40_000, "organs": 90_000, "sinew": 40_000}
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
# The course's four sinew channel groups, by Acu361's channel codes.
SINEW_GROUPS = {
    "armYin": ("LU", "HT", "PC"),
    "armYang": ("LI", "SI", "TE"),
    "legYin": ("SP", "KI", "LR"),
    "legYang": ("ST", "BL", "GB"),
}
SINEW_REACH = 0.045  # metres: skin this close to one of a group's channels is in its territory
SINEW_LIFT = 0.0015  # metres a territory floats above the skin, so it shows over it
LEG_YIN_END = "CV3"  # the leg yin groups end on the lower abdomen: their lines stop at this point's height
# The leg yang groups lie on the leg and end on the face; their run up the trunk, between these
# points' heights (the front of the hip bone and the neck), is left out so it doesn't cover the trunk.
LEG_YANG_GAP = ("GB27", "ST9")
UNDER_SHORTS = 0.03  # metres: skin with the shorts this far out along its normal is under them
MASK_PX = 2  # mask pixels per figure unit
# Flat colors that tell the groups apart in the mask render; the skin renders black.
MASK_COLORS = ((255, 0, 0), (0, 255, 0), (0, 0, 255), (255, 255, 0))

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


def sinew_cuts(src: Path) -> tuple[float, tuple[float, float]]:
    """The height (metres) above which the leg yin groups stop, and the band the leg yang groups skip."""
    points = json.loads((src / "points.json").read_text())["points"]
    height = {p["code"]: gl(p["pos"]).z for p in points if p["side"] in ("L", "M")}
    return height[LEG_YIN_END], (height[LEG_YANG_GAP[0]], height[LEG_YANG_GAP[1]])


def channel_tree(src: Path) -> tuple[KDTree, list[str]]:
    """Every sample of every sinew group's channel lines, tagged with its group."""
    end_z, (gap_lo, gap_hi) = sinew_cuts(src)
    meridians = json.loads((src / "meridians.json").read_text())["meridians"]
    samples, groups = [], []
    for group, codes in SINEW_GROUPS.items():
        for code in codes:
            for segs in meridians[code]["lines"].values():
                for seg in segs:
                    for q in seg["points"]:
                        pos = gl(q)
                        if group == "legYin" and pos.z > end_z:
                            break
                        if group == "legYang" and gap_lo < pos.z < gap_hi:
                            continue
                        samples.append(pos)
                        groups.append(group)
    tree = KDTree(len(samples))
    for k, pos in enumerate(samples):
        tree.insert(pos, k)
    tree.balance()
    return tree, groups


def world_bvh(objs: list[bpy.types.Object]) -> BVHTree:
    """One BVH tree over several meshes, in world space."""
    verts, polys = [], []
    for o in objs:
        base = len(verts)
        verts += [o.matrix_world @ v.co for v in o.data.vertices]
        polys += [[base + i for i in p.vertices] for p in o.data.polygons]
    return BVHTree.FromPolygons(verts, polys)


def outermost_hit(bvh: BVHTree, co: Vector, normal: Vector) -> Vector | None:
    """Where a ray out of the skin last crosses the shorts within reach (their outer face), or None."""
    hit, start, reach = None, co, UNDER_SHORTS
    while reach > 0:
        loc, _, _, dist = bvh.ray_cast(start, normal, reach)
        if loc is None:
            break
        hit, start, reach = loc, loc + normal * 1e-4, reach - dist - 1e-4
    return hit


def sinew(src: Path, garment_file: Path) -> tuple[list[bpy.types.Object], list[tuple[bpy.types.Object, str, str]]]:
    """The skin and shorts, and each sinew group's territory as its own mesh, lifted off the skin.

    Territory under the shorts is carried out onto their outer face, so each area runs on across them.
    The whole skin is used for this; only the picture's skin leaves out what the shorts cover.
    """
    bpy.ops.wm.read_factory_settings(use_empty=True)
    (whole_skin,) = load(src / "skin.glb")
    shown = uncovered(whole_skin)
    whole_skin.hide_render = True
    garment = load(garment_file)
    shorts = world_bvh(garment)
    tree, groups = channel_tree(src)
    m, rot = whole_skin.matrix_world, whole_skin.matrix_world.to_3x3()
    mesh = whole_skin.data
    world, owner = [], []
    for v in mesh.vertices:
        co, normal = m @ v.co, (rot @ v.normal).normalized()
        _, k, dist = tree.find(co)
        owner.append(groups[k] if dist <= SINEW_REACH else None)
        on_shorts = outermost_hit(shorts, co, normal)
        world.append((on_shorts if on_shorts is not None else co) + normal * SINEW_LIFT)
    parts = []
    for group in SINEW_GROUPS:
        faces = [p for p in mesh.polygons if 2 * sum(owner[i] == group for i in p.vertices) > len(p.vertices)]
        used = sorted({i for p in faces for i in p.vertices})
        index = {i: n for n, i in enumerate(used)}
        part = bpy.data.meshes.new(group)
        part.from_pydata([world[i] for i in used], [], [[index[i] for i in p.vertices] for p in faces])
        obj = bpy.data.objects.new(group, part)
        bpy.context.scene.collection.objects.link(obj)
        # The cuts go with the model (glTF y is Blender z), so the viewer's flow arrows stop where the area does.
        end_z, gap = sinew_cuts(src)
        if group == "legYin":
            obj["below"] = round(end_z, 4)
        if group == "legYang":
            obj["skip"] = [round(z, 4) for z in gap]
        parts.append((obj, group, group))
        print(f"SINEW {group}: {len(faces)} faces")
    return [shown, *garment], parts


def sinew_masks(cover: list[bpy.types.Object], parts: list[tuple[bpy.types.Object, str, str]], out: Path) -> None:
    """White masks of each territory as the front and back figures see it, the skin and shorts hiding what they cover."""
    scene = bpy.context.scene
    for o in cover:
        o.color = (0, 0, 0, 1)
    for (o, _, _), c in zip(parts, MASK_COLORS):
        o.color = (*(v / 255 for v in c), 1)
    cam = figure_camera(scene)
    r = scene.render
    r.engine, r.resolution_x, r.resolution_y, r.film_transparent = "BLENDER_WORKBENCH", W * MASK_PX, H * MASK_PX, True
    r.image_settings.file_format, r.image_settings.color_mode = "PNG", "RGBA"
    scene.display.render_aa = "OFF"
    r.dither_intensity = 0
    scene.view_settings.view_transform = "Standard"
    sh = scene.display.shading
    sh.light, sh.color_type, sh.show_object_outline, sh.show_cavity = "FLAT", "OBJECT", False, False
    for view in ("front", "back"):
        aim(cam, view)
        r.image_settings.color_mode = "RGBA"
        raw = out / "img" / f"sinew-{view}-raw.png"
        r.filepath = str(raw)
        bpy.ops.render.render(write_still=True)
        img = bpy.data.images.load(str(raw))
        # The masks are white on black, one channel, read by the figure as luminance.
        r.image_settings.color_mode, r.image_settings.compression = "BW", 100
        px = np.empty(len(img.pixels), dtype=np.float32)
        img.pixels.foreach_get(px)
        px = np.rint(px.reshape(-1, 4) * 255)
        for (_, group, _), c in zip(parts, MASK_COLORS):
            hit = np.all(px[:, :3] == c, axis=1) & (px[:, 3] > 0)
            mask = np.zeros((len(px), 4), dtype=np.float32)
            mask[hit, :3] = 1
            mask[:, 3] = 1
            out_img = bpy.data.images.new(f"{group}-{view}", W * MASK_PX, H * MASK_PX)
            out_img.pixels.foreach_set(mask.ravel())
            out_img.save_render(str(out / "img" / f"sinew-{group}-{view}.png"), scene=scene)
        bpy.data.images.remove(img)
        raw.unlink()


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
    elif layer == "sinew":
        src, garment_file, out = (Path(a) for a in args[1:4])
        cover, parts = sinew(src, garment_file)
        sinew_masks(cover, parts, out)
        export(parts, layer, out / "models")
    elif layer == "organs":
        root, out_dir = Path(args[1]), Path(args[2])
        export(organs(root), layer, out_dir)
    else:
        raise SystemExit(f"unknown layer {layer!r}; expected skin, organs or sinew")


if __name__ == "__main__":
    main()
