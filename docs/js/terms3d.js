/*
 * The Body Terms figures, posed and drawn from the site's 3D models (CC BY-SA 4.0):
 * the movements on the skeleton (Movement, MOTIONS), and the starting positions, directions and planes
 * (BodyFigure, BODIES).
 *
 * An ES module that Atlas.loadTermFigures (figure3d.js) loads on demand. One TermStage holds the
 * only WebGL renderer; each FigureCard's canvas gets a copy of its picture, with the arrows and
 * labels drawn over it, so every figure on the page shares one graphics context.
 *
 * A pair's first term is drawn in --accent and its second in --fire, on the figures and the page.
 * Axes: +x is the client's left, +y up, +z front, in metres. Joint centers, ranges and arrows are
 * placed by eye on the model, so they illustrate and don't measure.
 *
 * A movement's pose is a number s: 0 is the start, 1 the end of the first term and -1 the end of
 * the second. The figure shows all three at once: the start solid, and each end as a ghost.
 */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const RAD = Math.PI / 180;
const FOV = 20;
const HAND = "of hand|metacarpal|Scaphoid|Lunate|Triquetrum|Pisiform|Trapezium|Trapezoid|Capitate|Hamate";
const FOREARM = `Radius|Ulna|${HAND}`;
const ARM = `Humerus|${FOREARM}`;
const FOOT = "of foot|metatarsal|Calcaneus|Navicular|Cuboid|cuneiform";
const right = (names) => new RegExp(`^(?=.*(?:${names})).*\\.r$`);

const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const ELBOW = [-0.216, 1.097, -0.033], SHOULDER = [-0.17, 1.382, -0.025], CLAVICLE_IN = [-0.015, 1.395, 0.045];
const FINGER = "Distal phalanx of third finger of hand.r";
const THUMB = "Distal phalanx of first finger of hand.r";
const THORAX = /^(Vertebra (T|C[67])|.*\brib\.)/;
const TOE = "Distal phalanx of second finger of foot.r";

/* Side bending is shared between the joints under T11 down to L5 (their heights); each turns everything above it. */
const BENDS = [["T11", 1.15], ["T12", 1.12], ["L1", 1.085], ["L2", 1.06], ["L3", 1.03], ["L4", 1], ["L5", 0.965]];
const TRUNK_FIXED = `Sacrum|Coccyx|Ilium|Ischium|Pubis|Femur|Patella|Tibia|Fibula|Talus|${FOOT}`;
const bendParts = BENDS.map(([, y], i) => {
  const below = BENDS.slice(i + 1).map(([v]) => `Vertebra ${v}$`);
  return { on: new RegExp(`^(?!.*(?:${[TRUNK_FIXED, ...below].join("|")}))`), pivot: [0, y, -0.03], axis: Z, n: 0, a: 4, b: -4 };
});

/*
 * One entry per movement id in data/terms.js:
 *   parts   the moving pieces, farthest from the trunk first, each turned about `axis` through `pivot`
 *           (degrees at the start, first and second end), slid along `move`, or swung round a `cone`
 *   near    pieces that stay still but belong to the joint: drawn solid, and kept in frame
 *   tips    where the arcs start, for both terms or one list each: a piece (its center), or a point
 *           [x, y, z] carried by the first part
 *   from    the direction the camera looks from
 *   carried pieces that only ride along: drawn faint, with no ghost
 *   fit     frame only these pieces; crop cuts a long bone's box off at a height, for framing
 *   still   pieces a part carries that don't make the movement: drawn solid, with no ghost
 *   both    also do it, mirrored, on the client's left
 *   mid     draw the midline between two heights
 */
const MOTIONS = {
  flex: {
    parts: [{ on: right(FOREARM), pivot: ELBOW, axis: X, n: -65, a: -140, b: 0 }],
    near: right("Humerus|Scapula|Clavicle"), tips: [FINGER], from: [-1, 0.05, 0.12],
  },
  abd: {
    parts: [{ on: right(ARM), pivot: SHOULDER, axis: Z, n: -35, a: -85, b: 5 }],
    near: right("Scapula|Clavicle"), tips: [FINGER], from: [0, 0.05, 1], mid: [0.75, 1.5],
  },
  rot: {
    parts: [
      { on: right(FOREARM), pivot: ELBOW, axis: X, n: -90, a: -90, b: -90 },
      { on: right(ARM), pivot: SHOULDER, axis: Y, n: 0, a: -50, b: 45 },
    ],
    near: right("Scapula|Clavicle"), tips: [FINGER], from: [0, 1, 0.45],
  },
  dorsi: {
    parts: [{ on: right(`Talus|${FOOT}`), pivot: [-0.078, 0.075, -0.042], axis: X, n: 0, a: -20, b: 45 }],
    near: right("Tibia|Fibula"), crop: { Tibia: 0.2, Fibula: 0.2 }, tips: [TOE], from: [-1, 0.1, 0.15],
  },
  pro: {
    parts: [
      { on: right(`Radius|${HAND}`), pivot: [-0.247, 0.862, 0.014], axis: [0.04, 0.994, -0.197], n: 80, a: 0, b: 155 },
      { on: right(FOREARM), pivot: ELBOW, axis: X, n: -80, a: -80, b: -80 },
    ],
    still: right("Ulna"), near: right("Humerus"), crop: { Humerus: 1.16 }, tips: [THUMB], from: [-1, 0.55, 0.75],
  },
  inv: {
    parts: [{ on: right(FOOT), pivot: [-0.076, 0.052, -0.035], axis: [0, 0.15, 1], n: 0, a: 28, b: -18 }],
    near: right("Tibia|Fibula|Talus"), crop: { Tibia: 0.13, Fibula: 0.13 }, tips: [[-0.085, -0.05, 0.09]], from: [0, 0.12, 1], mid: [0, 0.14],
  },
  elev: {
    both: true, carried: new RegExp(ARM),
    parts: [
      { on: right(`Scapula|${ARM}`), move: [0.004, 0.04, 0], n: 0, a: 1, b: -0.75 },
      { on: right("Clavicle"), pivot: CLAVICLE_IN, axis: Z, n: 0, a: -17, b: 12 },
    ],
    near: THORAX, fit: /Scapula|Clavicle/, tips: { a: [[-0.15, 1.44, -0.06]], b: [[-0.1, 1.24, -0.1]] }, from: [0, 0.1, -1],
  },
  prot: {
    both: true, carried: new RegExp(ARM),
    parts: [
      { on: right(`Scapula|${ARM}`), pivot: [0, 1.35, 0], axis: Y, n: 0, a: 20, b: -14 },
      { on: right("Clavicle"), pivot: CLAVICLE_IN, axis: Y, n: 0, a: 20, b: -14 },
    ],
    near: THORAX, fit: /Scapula|Clavicle/, tips: { a: [[-0.2, 1.36, -0.07]], b: [[-0.075, 1.3, -0.125]] }, from: [0, 0.9, -1],
  },
  lat: {
    parts: bendParts, near: /^(Sacrum|Ilium|Ischium|Pubis)/, tips: ["Frontal bone"], from: [0, 0.05, 1], labels: ["Right", "Left"],
  },
  circ: {
    spin: true,
    parts: [{ on: right(ARM), pivot: SHOULDER, cone: [-0.8, -0.5, 0.33], half: 20 }],
    near: right("Scapula|Clavicle"), tips: [FINGER], from: [-0.55, 0.15, 1],
  },
};

const v3 = (a) => new THREE.Vector3(...a);
const about = (pivot, q) => new THREE.Matrix4().makeTranslation(...pivot)
  .multiply(new THREE.Matrix4().makeRotationFromQuaternion(q))
  .multiply(new THREE.Matrix4().makeTranslation(...pivot.map((c) => -c)));
const between = (p, s) => (s >= 0 ? p.n + (p.a - p.n) * s : p.n + (p.b - p.n) * -s);
/** A box's eight corners, moved by m when given. */
const corners = (box, m) => Array.from({ length: 8 }, (_, i) => {
  const c = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z);
  return m ? c.applyMatrix4(m) : c;
});
const ease = (t) => t * t * (3 - 2 * t);

/** The same part on the client's left: a mirrored turn keeps its x axis and reverses the other two. */
const mirror = (p) => ({
  ...p, on: new RegExp(p.on.source.replace("\\.r$", "\\.l$")),
  pivot: p.pivot && [-p.pivot[0], p.pivot[1], p.pivot[2]],
  axis: p.axis && [p.axis[0], -p.axis[1], -p.axis[2]],
  move: p.move && [-p.move[0], p.move[1], p.move[2]],
});

/** One part's transform at pose s. A cone takes s as a turn around the circle, and starts from `reach`, where the limb points. */
function partMatrix(p, s, reach) {
  if (p.move) return new THREE.Matrix4().makeTranslation(...p.move.map((c) => c * between(p, s)));
  if (!p.cone) return about(p.pivot, new THREE.Quaternion().setFromAxisAngle(v3(p.axis).normalize(), between(p, s) * RAD));
  const d = v3(p.cone).normalize(), u = new THREE.Vector3(0, 0, 1).cross(d).normalize(), w = d.clone().cross(u);
  const hinge = u.multiplyScalar(Math.cos(s * 2 * Math.PI)).add(w.multiplyScalar(Math.sin(s * 2 * Math.PI)));
  return about(p.pivot, new THREE.Quaternion().setFromAxisAngle(hinge, p.half * RAD)
    .multiply(new THREE.Quaternion().setFromUnitVectors(reach, d)));
}

class Movement {
  /** The scene for one movement: still bones, the moving bones, and their ghosts. */
  constructor(id, pieces) {
    const M = MOTIONS[id];
    this.motion = M;
    this.from = M.from;
    this.parts = M.both ? [...M.parts, ...M.parts.map(mirror)] : M.parts;
    /* Each arc's starting points: [point, the parts that carry it]. */
    this.tips = {};
    for (const k of ["a", "b"]) {
      const own = (M.tips[k] || M.tips).map((t) => (typeof t === "string" ? [pieces.byName[t].center, M.parts.filter((p) => p.on.test(t))] : [v3(t), [M.parts[0]]]));
      this.tips[k] = M.both ? [...own, ...own.map(([c, ps]) => [c.clone().setX(-c.x), ps.map(mirror)])] : own;
    }
    const cone = this.parts.find((p) => p.cone);
    this.reach = cone && this.tips.a[0][0].clone().sub(v3(cone.pivot)).normalize();
    this.scene = new THREE.Scene();
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x5c5a66, 1.6));
    const mat = (opts) => new THREE.MeshStandardMaterial({ roughness: 0.62, ...opts });
    const ghost = () => mat({ transparent: true, opacity: 0.3 });
    this.mats = {
      still: mat({ color: 0xcfc8b8 }), far: mat({ color: 0x8f959d, transparent: true, opacity: 0.16, depthWrite: false }),
      move: mat({ color: 0xf2b650 }), a: ghost(), b: ghost(), start: ghost(),
    };
    this.ghosts = M.spin ? [["a", 0.25], ["a", 0.5], ["a", 0.75]] : [["a", 1], ["b", -1], ["start", 0]];
    this.arcs = M.spin ? [["a", 1]] : [["a", 1], ["b", -1]];
    this.moving = [];
    this.near = [];
    for (const p of pieces.list) {
      const mesh = (m) => {
        const o = new THREE.Mesh(p.geometry, m);
        o.matrixAutoUpdate = false;
        o.matrix.copy(p.matrix);
        this.scene.add(o);
        return o;
      };
      const parts = this.parts.filter((q) => q.on.test(p.name));
      if (parts.length) {
        const carried = M.carried?.test(p.name), still = M.still?.test(p.name);
        const ghosts = (carried || still ? [] : this.ghosts).map(([k, s]) => {
          const o = mesh(this.mats[k]);
          o.matrix.copy(this.matrixFor(p, parts, s));
          o.renderOrder = 1;
          return o;
        });
        this.moving.push({ p, parts, o: mesh(carried ? this.mats.far : still ? this.mats.still : this.mats.move), ghosts });
      } else {
        const near = M.near.test(p.name);
        mesh(near ? this.mats.still : this.mats.far);
        if (near) this.near.push(p);
      }
    }
  }

  matrixFor(p, parts, s) {
    const m = p.matrix.clone();
    for (const q of parts) m.premultiply(partMatrix(q, s, this.reach));
    return m;
  }

  /** Where an arc's starting point has moved to at pose s. */
  tipAt([point, parts], s) {
    const c = point.clone();
    for (const q of parts) c.applyMatrix4(partMatrix(q, s, this.reach));
    return c;
  }

  tint({ a, b, muted }) {
    this.mats.a.color.set(a);
    this.mats.b.color.set(b);
    this.mats.start.color.set(muted);
  }

  pose(s) {
    for (const { p, parts, o, ghosts } of this.moving) {
      o.matrix.copy(this.matrixFor(p, parts, s));
      o.matrixWorldNeedsUpdate = true;
      ghosts.forEach((g, i) => { g.visible = Math.abs(this.ghosts[i][1] - s) > 0.04; });
    }
  }

  /** The points the first view must show: the joint, every end position and the arcs. */
  extent() {
    const out = [], keep = (c) => out.push(c), take = (box, m) => out.push(...corners(box, m));
    for (const [k, end] of this.arcs) for (const tip of this.tips[k]) for (let j = 0; j <= 8; j++) keep(this.tipAt(tip, (end * j) / 8));
    const { crop = {}, fit } = this.motion;
    for (const p of this.near) {
      if (fit && !fit.test(p.name)) continue;
      const box = p.box.clone(), top = Object.entries(crop).find(([k]) => p.name.startsWith(k));
      if (top) box.max.y = Math.min(box.max.y, top[1]);
      take(box);
    }
    for (const { p, parts } of this.moving) {
      if (fit && !fit.test(p.name)) continue;
      for (const s of [0, ...this.ghosts.map((g) => g[1])]) take(p.geometry.boundingBox, this.matrixFor(p, parts, s));
    }
    return out;
  }

  /** The midline, and the arc and name of each term. */
  marks(pen, labels) {
    const M = this.motion;
    if (M.mid) pen.dash(M.mid.map((y) => new THREE.Vector3(0, y, 0.1)));
    for (const [k, end] of this.arcs) this.tips[k].forEach((tip, i) => {
      pen.arrow(Array.from({ length: 33 }, (_, j) => this.tipAt(tip, (end * j) / 32)), k, i === 0 && (M.labels || labels)[k === "a" ? 0 : 1]);
    });
  }
}

/*
 * One entry per starting position, direction pair and plane id in data/terms.js:
 *   from    the direction the camera looks from
 *   box     the part of the body in the first view, as two corners
 *   arrows  [term, the points along it, its name if it isn't the pair's, "over" to name it above its middle]
 *   dash    a dashed line's two ends, and its color; rings mark places, in a term's color
 *   notes   [point, words, color]
 *   plane   the axis the glass sheet cuts across, where, and its half width and height
 *   layers  cut the skin and then the muscles away from the client's right to left
 *   bones   show the skeleton instead of the skin, with `parts` (as in MOTIONS) turned by `a` on both sides
 */
const WHOLE = [[-0.34, 0, -0.12], [0.34, 1.75, 0.13]];
const BODIES = {
  western: {
    from: [0, 0, 1], box: [[-0.36, 0, -0.1], [0.36, 1.74, 0.1]], bones: true,
    notes: [[[0.45, 0.64, 0.05], "Palms forward"]],
  },
  tam: {
    from: [0, 0, 1], box: [[-0.4, 0, -0.1], [0.72, 2.1, 0.1]], bones: true,
    parts: [
      { on: right(ARM), pivot: SHOULDER, axis: Z, a: -95 },
      { on: right(`Scapula|${ARM}`), pivot: [-0.1, 1.33, -0.07], axis: Z, a: -35 },
      { on: right(`Clavicle|Scapula|${ARM}`), pivot: CLAVICLE_IN, axis: Z, a: -18 },
    ],
    arrows: [["a", [[0.54, 0.1, 0], [0.54, 1.95, 0]], "Yin"], ["b", [[0.68, 1.95, 0], [0.68, 0.1, 0]], "Yang"]],
  },
  si: {
    from: [0, 0, 1], box: [[-0.34, -0.03, -0.1], [0.46, 1.76, 0.1]],
    arrows: [["a", [[0.42, 0.88, 0], [0.42, 1.66, 0]]], ["b", [[0.42, 0.88, 0], [0.42, 0.08, 0]]]],
  },
  ap: {
    from: [-1, 0, 0], box: [[-0.3, 0.8, -0.42], [0.3, 1.74, 0.42]],
    arrows: [["a", [[0, 1.24, 0], [0, 1.24, 0.3]]], ["b", [[0, 1.24, 0], [0, 1.24, -0.3]]]],
  },
  ml: {
    from: [0, 0, 1], box: [[-0.42, 0.72, -0.1], [0.42, 1.74, 0.1]], dash: [[0, 0.7, 0.1], [0, 1.74, 0.1]],
    arrows: [1, -1].flatMap((x) => [["a", [[0.17 * x, 1.2, 0.1], [0.025 * x, 1.2, 0.1]], x < 0 ? undefined : null, "over"], ["b", [[0.17 * x, 1.2, 0.1], [0.36 * x, 1.2, 0.1]], x < 0 ? undefined : null, "over"]]),
  },
  pd: {
    from: [-0.25, 0, 1], box: WHOLE,
    arrows: [
      ["a", [[-0.27, 1.1, 0.02], [-0.23, 1.37, 0]]], ["b", [[-0.27, 1.1, 0.02], [-0.34, 0.74, 0.1]]],
      ["a", [[0.2, 0.36, 0.03], [0.22, 0.6, 0.03]]], ["b", [[0.2, 0.36, 0.03], [0.18, 0.06, 0.03]]],
    ],
  },
  sd: {
    from: [0, 0, 1], box: [[-0.36, 0.72, -0.1], [0.36, 1.74, 0.1]], layers: [-0.055, 0.055],
    notes: [[[-0.26, 1.58, 0], "Skin: superficial", "a"], [[0, 1.79, 0], "Muscle"], [[0.22, 1.58, 0], "Bone: deep", "b"]],
  },
  ru: {
    from: [0, 0, 1], box: [[-0.42, 0.67, 0], [-0.1, 1.06, 0.1]],
    arrows: [["a", [[-0.265, 0.9, 0.05], [-0.36, 0.9, 0.05]]], ["b", [[-0.265, 0.9, 0.05], [-0.17, 0.9, 0.05]]]],
  },
  pp: {
    from: [-1, 0.12, 0], box: [[-0.3, -0.1, -0.25], [-0.05, 0.92, 0.36]],
    arrows: [
      ["a", [[-0.28, 0.79, 0.08], [-0.28, 0.79, 0.24]], "Palmar"], ["b", [[-0.28, 0.79, 0.02], [-0.28, 0.79, -0.14]], "Dorsal"],
      ["a", [[-0.1, 0, 0.05], [-0.1, -0.08, 0.05]], "Plantar"], ["b", [[-0.1, 0.07, 0.05], [-0.1, 0.2, 0.05]], "Dorsal"],
    ],
  },
  mid: {
    from: [0, 0, 1], box: WHOLE, dash: [[0, -0.02, 0.1], [0, 1.78, 0.1], "a"],
    rings: [[[-0.265, 0.8, 0.06], "b"], [[0.265, 0.8, 0.06], "b"]],
    notes: [[[0.14, 1.72, 0.1], "Midline", "a"], [[0.3, 0.94, 0.06], "Bilateral", "b"]],
  },
  sag: {
    from: [-0.9, 0.25, 0.8], box: [[-0.2, 0, -0.08], [0.2, 1.8, 0.08]], plane: ["x", 0, 0.32, 0.95],
    notes: [[[-0.36, 1.5, 0], "Right"], [[0.36, 1.5, 0], "Left"]],
  },
  fro: {
    from: [-0.7, 0.25, 0.9], box: [[-0.2, 0, -0.08], [0.2, 1.8, 0.08]], plane: ["z", -0.02, 0.42, 0.95],
    notes: [[[0.12, 1.35, 0.4], "Front"], [[-0.2, 1.35, -0.3], "Back"]],
  },
  tra: {
    from: [-0.5, 0.4, 1], box: [[-0.3, 0.06, -0.1], [0.3, 1.72, 0.1]], plane: ["y", 1.02, 0.42, 0.34],
    notes: [[[0.4, 1.3, 0], "Upper"], [[0.4, 0.6, 0], "Lower"]],
  },
};

class BodyFigure {
  /** The scene for one position, direction pair or plane: the skeleton in its pose, or the body and the glass sheet or the layers cut away. */
  constructor(id, layers) {
    const B = BODIES[id];
    this.body = B;
    this.from = B.from;
    this.scene = new THREE.Scene();
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x5c5a66, 1.3));
    const add = (pieces, mat, test = () => true, parts = []) => pieces.list.filter(test).forEach((p) => {
      const o = new THREE.Mesh(p.geometry, mat);
      o.matrixAutoUpdate = false;
      o.matrix.copy(p.matrix);
      for (const q of parts) if (q.on.test(p.name)) o.matrix.premultiply(partMatrix(q, 1));
      this.scene.add(o);
    });
    const mat = (color, opts) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, side: THREE.DoubleSide, ...opts });
    const before = (x) => [new THREE.Plane(new THREE.Vector3(-1, 0, 0), x)];
    if (B.bones) {
      const parts = (B.parts || []).map((p) => ({ n: 0, ...p })), both = [...parts, ...parts.map(mirror)];
      add(layers.bones, mat(0xcfc8b8), undefined, both);
      return;
    }
    const [skinTo, muscleTo] = B.layers || [];
    const cut = B.layers ? { clippingPlanes: before(skinTo) } : {};
    const isShorts = (p) => p.name === "Shorts";
    add(layers.skin, mat(0xb9b3ab, cut), (p) => !isShorts(p));
    add(layers.skin, mat(0x3a4a5e, cut), isShorts);
    if (B.layers) {
      add(layers.muscles, mat(0xa9443c, { clippingPlanes: before(muscleTo) }));
      add(layers.bones, mat(0xe9e1cf));
    }
    if (B.plane) this.addPlane(layers.skin, add, ...B.plane);
  }

  /** A glass sheet across the body, and a band on the skin where it cuts. */
  addPlane(skin, add, axis, at, wide, tall) {
    const flat = new THREE.PlaneGeometry(wide * 2, tall * 2), turn = { x: [0, Math.PI / 2, 0], y: [Math.PI / 2, 0, 0], z: [0, 0, 0] }[axis];
    this.glass = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
    this.edge = new THREE.LineBasicMaterial();
    const normal = new THREE.Vector3().setComponent("xyz".indexOf(axis), 1), half = 0.005;
    this.band = new THREE.MeshBasicMaterial({
      side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      clippingPlanes: [new THREE.Plane(normal, half - at), new THREE.Plane(normal.clone().negate(), half + at)],
    });
    add(skin, this.band);
    for (const o of [new THREE.Mesh(flat, this.glass), new THREE.LineSegments(new THREE.EdgesGeometry(flat), this.edge)]) {
      o.rotation.set(...turn);
      o.position.set(0, 0.9, 0).setComponent("xyz".indexOf(axis), at);
      this.scene.add(o);
    }
  }

  extent() { return corners(new THREE.Box3(v3(this.body.box[0]), v3(this.body.box[1]))); }

  tint({ a }) { if (this.glass) for (const m of [this.glass, this.edge, this.band]) m.color.set(a); }

  /* Only movements move. */
  pose() {}

  marks(pen, labels) {
    const { dash, rings = [], arrows = [], notes = [] } = this.body;
    if (dash) pen.dash([v3(dash[0]), v3(dash[1])], dash[2]);
    for (const [p, color] of rings) pen.ring(v3(p), color);
    for (const [k, pts, name, place] of arrows) pen.arrow(pts.map(v3), k, name === undefined ? labels[k === "a" ? 0 : 1] : name, place);
    for (const [p, words, color] of notes) pen.label(v3(p), words, color);
  }
}
/* Seconds for one loop, and how it splits: out, hold, back, and the same for the second term. */
const LOOP = 5.2, SPIN = 3.2, HOLD_MS = 650;
const loopPose = (t) => {
  const u = (t % LOOP) / LOOP, half = u < 0.5 ? u * 2 : u * 2 - 1, sign = u < 0.5 ? 1 : -1;
  return sign * (half < 0.36 ? ease(half / 0.36) : half < 0.6 ? 1 : half < 0.96 ? ease((0.96 - half) / 0.36) : 0);
};

/** Draws over a card's picture, at points given on the body. */
class Pen {
  constructor(canvas, camera, colors, dpr) {
    Object.assign(this, { camera, colors, w: canvas.clientWidth, h: canvas.clientHeight, g: canvas.getContext("2d"), names: [] });
    this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.g.font = `600 ${this.w > 420 ? 14 : 12}px ${getComputedStyle(canvas).fontFamily}`;
  }

  at(v) { const p = v.clone().project(this.camera); return [((p.x + 1) / 2) * this.w, ((1 - p.y) / 2) * this.h]; }

  stroke(pts, color, width, dash = []) {
    const g = this.g;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.strokeStyle = color; g.lineWidth = width; g.lineCap = "round"; g.lineJoin = "round"; g.setLineDash(dash);
    g.stroke();
    g.setLineDash([]);
  }

  dash(points, color = "muted") { this.stroke(points.map((p) => this.at(p)), this.colors[color], 1.4, [5, 5]); }

  ring(point, color) {
    const [x, y] = this.at(point), g = this.g;
    for (const [c, width] of [["back", 6], [color, 2.5]]) { g.beginPath(); g.arc(x, y, 13, 0, 2 * Math.PI); g.strokeStyle = this.colors[c]; g.lineWidth = width; g.stroke(); }
  }

  /** An arrow along the points, named past its tip, or over its middle with place "over". */
  arrow(points, color, name, place) {
    const pts = points.map((p) => this.at(p)), g = this.g, n = pts.length - 1;
    const tail = pts[Math.min(n - 1, Math.floor(n * 0.88))], [x, y] = pts[n], turn = Math.atan2(y - tail[1], x - tail[0]);
    this.stroke(pts, this.colors.back, 5.5);
    this.stroke(pts, this.colors[color], 2.5);
    g.beginPath();
    g.moveTo(x + 6 * Math.cos(turn), y + 6 * Math.sin(turn));
    for (const d of [2.5, -2.5]) g.lineTo(x + 8 * Math.cos(turn + d), y + 8 * Math.sin(turn + d));
    g.fillStyle = this.colors[color];
    g.fill();
    if (!name) return;
    const half = g.measureText(name).width / 2 + 6;
    if (place === "over") this.names.push([name, color, (pts[0][0] + x) / 2, (pts[0][1] + y) / 2 - 14]);
    else this.names.push([name, color, x + Math.cos(turn) * (half + 8), y + Math.sin(turn) * 18]);
  }

  label(point, name, color = "muted") { this.names.push([name, color, ...this.at(point)]); }

  /** Names go on last, over every arrow, and stay inside the picture. */
  finish() {
    const g = this.g;
    g.textBaseline = "middle";
    g.textAlign = "center";
    for (const [name, color, x, y] of this.names) {
      const half = g.measureText(name).width / 2 + 6;
      const tx = Math.min(this.w - half, Math.max(half, x)), ty = Math.min(this.h - 12, Math.max(12, y));
      g.lineWidth = 4; g.lineJoin = "round"; g.strokeStyle = this.colors.back; g.strokeText(name, tx, ty);
      g.fillStyle = this.colors[color]; g.fillText(name, tx, ty);
    }
  }
}

export class FigureCard {
  /** figure: a Movement or BodyFigure from the stage; labels: its two terms. The canvas must be on the page and visible. */
  constructor(stage, canvas, figure, labels = []) {
    this.stage = stage;
    this.canvas = canvas;
    this.figure = figure;
    this.labels = labels;
    this.s = 0;
    this.camera = new THREE.PerspectiveCamera(FOV, canvas.clientWidth / canvas.clientHeight, 0.05, 30);
    const key = new THREE.DirectionalLight(0xffffff, 1.9);
    key.position.set(-0.5, 0.8, 1);
    this.camera.add(key);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableZoom = false;
    this.controls.enablePan = false;
    this.frame();
    this.controls.update();
    this.controls.saveState();
    this.controls.addEventListener("change", () => this.draw());
    canvas.addEventListener("dblclick", () => this.controls.reset());
    if (Atlas.coarse) {
      this.controls.touches = { ONE: null, TWO: THREE.TOUCH.DOLLY_ROTATE };
      Atlas.twoFingerGestures(canvas, canvas.parentElement, "Two fingers to turn");
    }
    this.sizes = new ResizeObserver(() => this.draw());
    this.sizes.observe(canvas);
  }

  /** Aim the camera so everything in the figure's extent fits, with room for the labels. */
  frame() {
    const { camera, figure } = this, dir = v3(figure.from).normalize();
    const side = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), up = dir.clone().cross(side);
    const pts = figure.extent();
    const [x, y, z] = [side, up, dir].map((ax) => { const d = pts.map((p) => p.dot(ax)); return [Math.min(...d), Math.max(...d)]; });
    const mid = ([lo, hi]) => (lo + hi) / 2;
    this.controls.target.set(0, 0, 0).addScaledVector(side, mid(x)).addScaledVector(up, mid(y)).addScaledVector(dir, mid(z));
    const need = Math.max(y[1] - y[0], (x[1] - x[0]) / camera.aspect) * 1.16;
    camera.position.copy(this.controls.target).addScaledVector(dir, need / 2 / Math.tan((FOV / 2) * RAD) + (z[1] - z[0]) / 2);
  }

  dispose() {
    this.stop();
    this.sizes.disconnect();
    this.controls.dispose();
  }

  stop() { cancelAnimationFrame(this.raf); this.raf = 0; }

  /** Run step(seconds) every frame until it returns false or the card leaves the page. */
  run(step) {
    this.stop();
    const t0 = performance.now();
    const tick = (now) => {
      if (!this.canvas.isConnected) return this.dispose();
      const more = step((now - t0) / 1000);
      this.draw();
      this.raf = more ? requestAnimationFrame(tick) : 0;
      return undefined;
    };
    this.raf = requestAnimationFrame(tick);
  }

  /** Loop through both terms, or round the circle. */
  play() {
    this.run((t) => { this.s = this.figure.motion.spin ? (t / SPIN) % 1 : loopPose(t); return true; });
  }

  /** Move to pose s and stay there. */
  hold(s) {
    const from = this.s, still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.run((t) => {
      const k = still ? 1 : Math.min(1, (t * 1000) / HOLD_MS);
      this.s = from + (s - from) * ease(k);
      return k < 1;
    });
  }

  draw() {
    const { canvas, camera, figure } = this;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = this.stage.dpr;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    const css = getComputedStyle(canvas);
    const color = (name) => css.getPropertyValue(name).trim();
    const colors = { a: color("--accent"), b: color("--fire"), muted: color("--muted"), back: color("--surface-2") };
    figure.tint(colors);
    figure.pose(this.s);
    figure.scene.add(camera);
    this.stage.render(figure.scene, camera, canvas);
    figure.scene.remove(camera);
    const pen = new Pen(canvas, camera, colors, dpr);
    figure.marks(pen, this.labels);
    pen.finish();
  }
}

/** The meshes of a loaded model layer, with their names, places and boxes. */
function piecesOf(gltf) {
  const list = [];
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry.computeBoundingBox();
    const box = new THREE.Box3().setFromObject(o);
    list.push({ name: o.userData.name ?? o.parent.userData.name ?? o.name, geometry: o.geometry, matrix: o.matrixWorld.clone(), box, center: box.getCenter(new THREE.Vector3()) });
  });
  return { list, byName: Object.fromEntries(list.map((p) => [p.name, p])) };
}

export class TermStage {
  /** loadLayer(name) resolves to a model layer (viewer3d.js). Throws when the browser has no WebGL. */
  constructor(loadLayer) {
    this.loadLayer = loadLayer;
    this.dpr = Math.min(window.devicePixelRatio, 2);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.localClippingEnabled = true;
    this.layers = {};
    this.figures = {};
  }

  layer(name) { return (this.layers[name] ??= this.loadLayer(name).then(piecesOf)); }

  /** Resolves to the figure of a movement, by its id in data/terms.js. */
  async movement(id) {
    if (!MOTIONS[id]) throw new Error(`No figure for the movement "${id}": add it to MOTIONS in terms3d.js`);
    const bones = await this.layer("bones");
    return (this.figures["move-" + id] ??= new Movement(id, bones));
  }

  /** Resolves to the figure of a starting position, direction pair or plane, by its id in data/terms.js. */
  async body(id) {
    if (!BODIES[id]) throw new Error(`No figure for the position, direction or plane "${id}": add it to BODIES in terms3d.js`);
    const names = BODIES[id].bones ? ["bones"] : BODIES[id].layers ? ["skin", "muscles", "bones"] : ["skin"];
    const layers = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await this.layer(n)])));
    return (this.figures["body-" + id] ??= new BodyFigure(id, layers));
  }

  /** Render a scene and copy it into a card's canvas. */
  render(scene, camera, canvas) {
    const size = this.renderer.getSize(new THREE.Vector2());
    if (size.x !== canvas.width || size.y !== canvas.height) this.renderer.setSize(canvas.width, canvas.height, false);
    this.renderer.render(scene, camera);
    const g = canvas.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.drawImage(this.renderer.domElement, 0, 0);
  }
}
