"""
Make the videos' body figure: the outline of the site's 2D figure, and every channel whole
and in flow order.

Run inside Blender (5.x) with an empty scene, after render_2d.py:

    blender -b --factory-startup --python tools/anatomy/video_figure.py -- \
        temp/acu361 docs video/_shared/figure.js

The site draws on each figure only what that figure sees, so a channel breaks wherever the
body hides it. A video traces a channel from end to end instead. This script takes Acu361's
lines in the order of the point numbers and gives each stretch to the figure, front or back,
whose side of the body the skin there faces. The outline is the left half of the front
figure's silhouette; the back figure's is its mirror image.

The file is stamped with hashes of the site files it must match, and
tools/video/sync_shared.mjs refuses to run when they have changed since.
"""

import hashlib
import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from body_frame import CX, K, SITE_CHANNEL, to_fig  # on the path from the line above
from render_2d import PX, gl, load, simplify

VIEWS = ("front", "back")
SWITCH = 14  # figure units of badly facing line that moving to the other figure is worth
SMOOTH = 1.2  # figure units: the outline's smoothing, enough to lose the hems of the shorts
LAST = {"ST": "leg"}  # the segment a channel ends with, where Acu361 lists a side branch after it
STAMPED = ("js/data/body-2d.js", "img/body-front.webp")


def outline(image: Path) -> list[tuple[float, float]]:
    """The left half of the figure's silhouette, from the crown to the crotch, in figure units."""
    img = bpy.data.images.load(str(image))
    w, h = img.size
    inside = np.array(img.pixels[:]).reshape(h, w, 4)[::-1, :, 3] > 0.5
    mid = round(CX * PX)
    column = np.flatnonzero(inside[:, mid])
    x, y = mid, int(column[0])
    foot = int(column[-1])
    # Moore neighbour tracing, anticlockwise from the crown, until the outline meets the midline again.
    around = [(-1, 0), (-1, 1), (0, 1), (1, 1), (1, 0), (1, -1), (0, -1), (-1, -1)]
    path, heading = [(x, y)], 0
    while len(path) < 4 * (w + h) * PX:
        for turn in range(-2, 6):
            dx, dy = around[(heading + turn) % 8]
            if inside[y + dy, x + dx]:
                break
        heading = (heading + turn) % 8
        x, y = x + dx, y + dy
        path.append((x, y))
        if x >= mid and y >= foot - PX:
            break
    else:
        raise RuntimeError("the outline never came back to the midline")
    pts = np.array(path, float) / PX
    half = round(3 * SMOOTH * PX)
    kernel = np.exp(-0.5 * (np.arange(-half, half + 1) / (SMOOTH * PX)) ** 2)
    kernel /= kernel.sum()
    padded = np.pad(pts, ((half, half), (0, 0)), mode="edge")
    soft = np.stack([np.convolve(padded[:, i], kernel, mode="valid") for i in range(2)], axis=1)
    soft[0], soft[-1] = (CX, pts[0][1]), (CX, pts[-1][1])
    # A closed curve cannot be simplified from one end to the other, so cut it at the feet first.
    low = int(np.argmax(soft[:, 1]))
    line = [tuple(p) for p in soft]
    return [(round(a, 1), round(b, 1)) for a, b in simplify(line[: low + 1])[:-1] + simplify(line[low:])]


def faces(skin: bpy.types.Object, p: Vector) -> float:
    """How far the skin at p faces the front: 1 straight ahead, -1 straight back."""
    inverse = skin.matrix_world.inverted()
    hit, _, normal, _ = skin.closest_point_on_mesh(inverse @ p)
    if not hit:
        raise RuntimeError(f"no skin near {tuple(p)}")
    return -(skin.matrix_world.to_3x3() @ normal).normalized().y


def split(skin: bpy.types.Object, pts: list[Vector]) -> list[str]:
    """The figure that shows each point: the cheapest choice, where changing figure costs SWITCH."""
    total, back = {v: 0.0 for v in VIEWS}, []
    for i, p in enumerate(pts):
        step = (p - pts[i - 1]).length * K if i else 0
        front = faces(skin, p)
        cost = {"front": step * (1 - front) / 2, "back": step * (1 + front) / 2}
        came = {v: min(VIEWS, key=lambda u, v=v: total[u] + (u != v) * SWITCH) for v in VIEWS}
        total = {v: total[came[v]] + (came[v] != v) * SWITCH + cost[v] for v in VIEWS}
        back.append(came)
    view = min(VIEWS, key=total.get)
    out = [view]
    for came in reversed(back[1:]):
        view = came[view]
        out.append(view)
    return out[::-1]


def channel(skin: bpy.types.Object, code: str, lines: dict) -> list[list]:
    """One channel's pieces in flow order, each [view, [[dx from the midline, y], ...]], dx out to the side."""
    side = "M" if "M" in lines else "L"
    segs = sorted(lines[side], key=lambda s: s["id"] == LAST.get(code))
    out = []
    for seg in segs:
        pts = [gl(q) for q in seg["points"]]
        views = split(skin, pts)
        cuts = [0, *(i for i in range(1, len(pts)) if views[i] != views[i - 1]), len(pts)]
        for a, b in zip(cuts, cuts[1:]):
            # Each piece runs on to the next one's first point, so the two figures meet there.
            run = [to_fig(p.x, p.z, "front") for p in pts[a : min(b + 1, len(pts))]]
            if len(run) > 1:
                line = simplify([(0.0 if side == "M" else x - CX, y) for x, y in run])
                out.append([views[a], [[round(x, 1), round(y, 1)] for x, y in line]])
    return out


def main() -> None:
    """Write the videos' figure module."""
    src, docs, out = (Path(a) for a in sys.argv[sys.argv.index("--") + 1 :][:3])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    (skin,) = load(src / "skin.glb")
    bpy.context.view_layer.update()
    meridians = json.loads((src / "meridians.json").read_text())["meridians"]
    lines = {SITE_CHANNEL.get(c, c): channel(skin, c, m["lines"]) for c, m in meridians.items()}
    half = outline(docs / "img" / "body-front.webp")
    made = {f: hashlib.sha256((docs / f).read_bytes()).hexdigest() for f in STAMPED}

    def dump(d: object) -> str:
        return json.dumps(d, separators=(",", ":"))

    out.write_text(
        "// Generated by tools/anatomy/video_figure.py: do not edit. The videos' body figure, on the site's\n"
        "// 300 x 640 grid. Adapted from the Z-Anatomy body and Acu361 (https://github.com/Elwyn921/Acu361),\n"
        "// CC BY-SA 4.0, and under the same license.\n\n"
        "/** The site files this was made from, which tools/video/sync_shared.mjs checks. */\n"
        f"export const MADE_FROM = {dump(made)};\n\n"
        "/** Left half of the front figure's silhouette, crown to crotch; the back figure's is the same. */\n"
        f"export const BODY_HALF = {dump(half)};\n\n"
        "/** Each channel whole, in primary flow order: [view, [[dx from the midline, y], ...]] pieces. */\n"
        f"export const CHANNEL_LINES = {dump(lines)};\n"
    )
    print("OUTLINE", len(half), "points, length", round(sum(math.dist(a, b) for a, b in zip(half, half[1:]))))
    for code, ps in lines.items():
        print(code, " ".join(f"{v}:{len(p)}" for v, p in ps))


if __name__ == "__main__":
    main()
