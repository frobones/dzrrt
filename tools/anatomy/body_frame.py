"""
The 2D figure's frame: how the body figure's 300 x 640 coordinates sit on the
Z-Anatomy body.

The front and back figures are orthographic renders of the body (render_2d.py), so
a figure position and a body position convert exactly. Body coordinates are
Blender's, in metres: x toward the client's left, y toward the back, z up, soles at
z = 0. On the front figure the client's left is on the viewer's right; on the back
figure it is on the viewer's left. Acu361 gives positions in glTF millimetres:
(x, y, z) there is (x, -z, y) here, times 1000.
"""

W, H, CX = 300, 640, 150
SOLE_Y = 624  # figure y of the soles; the crown sits at y = 16
HEIGHT = 1.7095  # metres from the soles to the crown (Acu361's skin)
K = (SOLE_Y - 16) / HEIGHT  # figure units per metre


def to_fig(x: float, z: float, view: str) -> tuple[float, float]:
    """Body (x, z) in metres to figure (x, y) in the front or back view."""
    side = 1 if view == "front" else -1
    return CX + side * x * K, SOLE_Y - z * K


def from_fig(fx: float, fy: float, view: str) -> tuple[float, float]:
    """Figure (x, y) in the front or back view to body (x, z) in metres."""
    side = 1 if view == "front" else -1
    return side * (fx - CX) / K, (SOLE_Y - fy) / K


# The site's channel codes where they differ from WHO 2008's (Acu361's).
SITE_CHANNEL = {"BL": "UB", "KI": "KD", "TE": "SJ", "LR": "LV", "GV": "DU", "CV": "REN"}
# Point ids keep WHO's GV and CV prefixes (GV4, CV8); the other channels take the site's.
SITE_POINT = {k: v for k, v in SITE_CHANNEL.items() if k not in ("GV", "CV")}


def site_point(code: str) -> str:
    """WHO point code (BL13) to the site's point id (UB13)."""
    prefix = code.rstrip("0123456789")
    return SITE_POINT.get(prefix, prefix) + code[len(prefix) :]


def who_point(site_id: str) -> str:
    """The site's point id (UB13) to the WHO code (BL13); ids with no WHO code come back unchanged."""
    back = {v: k for k, v in SITE_POINT.items()}
    prefix = site_id.rstrip("0123456789")
    return back.get(prefix, prefix) + site_id[len(prefix) :]
