"""
Export the left knee, for the Anatomy tab's Knee panel, from the Z-Anatomy Blender file.

Run inside Blender (5.x), with scripts in the .blend disabled:

    blender -b --disable-autoexec temp/zanatomy/x/Z-Anatomy/Startup.blend \
        --python tools/anatomy/export_knee.py -- docs/models

Writes knee.glb: the parts of Netter plate 2-18 that Z-Anatomy models, in full detail, with the
long bones cut short. Z-Anatomy draws the quadriceps tendon and the patellar ligament as part of
rectus femoris, so both are cut out of that muscle: the tendon above the patella, the ligament
below it. It has no posterior meniscofemoral ligament.
"""

import sys

import bmesh
import bpy
from mathutils import Vector

# Heights (metres above the floor) of the cuts.
FEMUR_TOP, SHIN_BOTTOM = 0.56, 0.32
TENDON = (0.463, 0.53)
PATELLAR_LIGAMENT = (0.36, 0.427)

# Name in knee.glb -> (Z-Anatomy object, bottom cut, top cut); None leaves that end whole.
PARTS = {
    "Femur": ("Femur.l", None, FEMUR_TOP),
    "Tibia": ("Tibia.l", SHIN_BOTTOM, None),
    "Fibula": ("Fibula.l", SHIN_BOTTOM, None),
    "Patella": ("Patella.l", None, None),
    "Quadriceps tendon": ("Rectus femoris muscle.l", *TENDON),
    "Patellar ligament": ("Rectus femoris muscle.l", *PATELLAR_LIGAMENT),
    **{
        name: (f"{name}.l", None, None)
        for name in (
            "Medial patellar retinaculum",
            "Lateral patellar retinaculum",
            "Articular capsule of knee joint",
            "Superficial part of tibial collateral ligament",
            "Deep part of tibial collateral ligament",
            "Fibular collateral ligament",
            "Oblique popliteal ligament",
            "Arcuate popliteal ligament",
            "Medial meniscus",
            "Lateral meniscus",
            "Anterior meniscotibial ligament (Medial meniscus)",
            "Posterior meniscotibial ligament (Medial meniscus)",
            "Anterior meniscotibial ligament (Lateral meniscus)",
            "Posterior meniscotibial ligament (Lateral meniscus)",
            "Anterior cruciate ligament",
            "Posterior cruciate ligament",
            "Transverse ligament of knee",
        )
    },
}


def cut(bm: "bmesh.types.BMesh", z: float, keep_above: bool) -> None:
    """Cut the mesh level at height z, drop the side not kept, and close the opening."""
    found = bmesh.ops.bisect_plane(
        bm,
        geom=[*bm.verts, *bm.edges, *bm.faces],
        plane_co=Vector((0, 0, z)),
        plane_no=Vector((0, 0, 1)),
        clear_inner=keep_above,
        clear_outer=not keep_above,
    )
    edges = [g for g in found["geom_cut"] if isinstance(g, bmesh.types.BMEdge)]
    bmesh.ops.holes_fill(bm, edges=edges)


def piece(name: str, source: str, bottom: float | None, top: float | None) -> "bpy.types.Object":
    """A new object holding the source's shape in world space, cut to the heights given."""
    shape = bpy.data.objects[source].evaluated_get(bpy.context.evaluated_depsgraph_get())
    bm = bmesh.new()
    bm.from_mesh(shape.to_mesh())
    bm.transform(shape.matrix_world)
    # A mirrored object's faces turn inside out when its transform is applied.
    if shape.matrix_world.determinant() < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    if bottom is not None:
        cut(bm, bottom, keep_above=True)
    if top is not None:
        cut(bm, top, keep_above=False)
    if not bm.faces:
        raise SystemExit(f"{name}: nothing left of {source} after the cuts")
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    out = bpy.data.objects.new(f"knee {name}", mesh)
    out["name"] = name
    return out


def main() -> None:
    """Export every part to <out_dir>/knee.glb."""
    out_dir = sys.argv[-1]
    if missing := sorted({src for src, *_ in PARTS.values()} - set(bpy.data.objects.keys())):
        raise SystemExit(f"Z-Anatomy has no object named {missing}")
    made = [piece(name, *spec) for name, spec in PARTS.items()]
    for o in [o for o in bpy.data.objects if o not in made]:
        bpy.data.objects.remove(o, do_unlink=True)
    for o in made:
        bpy.context.scene.collection.objects.link(o)
        o.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=f"{out_dir}/knee.glb",
        export_format="GLB",
        use_selection=True,
        export_extras=True,
        export_apply=True,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=7,
        export_materials="NONE",
        export_normals=False,
        export_texcoords=False,
    )
    print(f"EXPORTED knee: {len(made)} parts, {sum(len(o.data.polygons) for o in made)} faces")


if __name__ == "__main__":
    main()
