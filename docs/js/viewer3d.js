/*
 * 3D anatomy viewer: the Z-Anatomy bones, muscles, joints and attachment surfaces, Acu361's skin
 * and the organs (docs/models, CC BY-SA 4.0) rendered with three.js.
 *
 * This is an ES module, loaded on demand with import() so the rest of the site stays
 * classic scripts. It exports Viewer3D. Model layers load lazily: bones and
 * muscles first, joints and attachments only when a view needs them.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const MODELS = "models/";
const COLORS = {
  bones: 0xe9e1cf, muscles: 0xa9443c, joints: 0x8fb39a, origin: 0xd94b2b, insertion: 0x2f6fd6, focus: 0xff8a3d, helper: 0xf2c39b,
  ligament: 0x3f8f5a, spot: 0x24324d, skin: 0xc4bab0, shorts: 0x1f3550,
};
/* Attachment areas on one landmark, a color per muscle. They keep clear of the Five Phase colors, which mean something else here. */
const AREA_COLORS = [0xe36bb0, 0x27bccb, 0x9266e8, 0xb5d433, 0x9c5f38, 0xf7c9e4, 0x0f6f78, 0x6d1f5c];
/* Below this skin opacity a click reaches the muscles under the skin. */
const SKIN_BLOCKS = 0.5;
/* Flow arrows sit FLOW_GAP metres apart along each channel and travel FLOW_SPEED metres a second. */
const FLOW_GAP = 0.06, FLOW_SPEED = 0.035;
/* Point labels appear once the camera is this close to what it looks at, as the 2D figure shows them when zoomed. */
const LABEL_DIST = 1.3;
/* Two taps this close together (ms) are a double tap. */
const DOUBLE_TAP_MS = 300;

const draco = new DRACOLoader().setDecoderPath("vendor/three-0.186.1/examples/jsm/libs/draco/gltf/");
const loader = new GLTFLoader().setDRACOLoader(draco);
const cache = {};
/* Each layer file and the two JSON indexes are fetched once per page, shared by every viewer. */
export function loadLayer(name) {
  if (!cache[name]) cache[name] = loader.loadAsync(MODELS + name + ".glb");
  return cache[name];
}
/* These links carry no version, so the browser checks its copy is current: an old map would not fit this script. */
const loadJson = (f) => fetch(MODELS + f, { cache: "no-cache" }).then((r) => {
  if (!r.ok) throw new Error(`${f}: HTTP ${r.status}`);
  return r.json();
});
let mapPromise = null;
const loadMaps = () => (mapPromise ??= Promise.all([loadJson("muscle-map.json"), loadJson("layers.json")]));

/* GLTFLoader sanitizes node names ("Trapezius muscle.l" -> "Trapezius_musclel") and keeps the original here. */
const partName = (o) => o.userData.name ?? o.name;
/* Paired pieces are named for the client's left (".l", +x); this swaps one to the right. */
const toRight = (n) => n.replace(/\.l$/, ".r");
/* The body system a node of the skin or organ file carries, set on it or on its parent node. */
const systemOf = (o) => o.userData.system ?? o.parent?.userData.system;

function material(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0, ...opts });
}

/* Where to look from when bone hides a muscle from the front and back: the client's left, then oblique, then from below. */
const OPEN_DIRS = [[1, 0, 0], [1, 0, 1], [1, 0, -1], [0, -0.8, 1], [1, -0.8, 1], [1, -0.8, 0], [0, -0.8, -1]].map((d) => new THREE.Vector3(...d).normalize());
/* The client's left copy of muscles that come in pairs, plus any that don't. */
const leftCopies = (meshes) => {
  const left = meshes.filter((m) => !/\.([oe]\d*)?r$/.test(partName(m)));
  return left.length ? left : meshes;
};

/* The subscapularis lies between the ribs and the shoulder blade, hidden from every side until the rib cage is lifted away; then its broad face shows from the front. */
const BEHIND_RIBS = new Set(["subscapularis"]);
const RIB_CAGE = /\brib\b|sternum|^Xiphoid/;

export class Viewer3D {
  /**
   * @param {HTMLElement} host  element to render into; it should have a height
   * @param {{onPick?: (muscleId: string) => void, onPoint?: (pointId: string) => void,
   *   onBone?: (piece: string) => void, onPiece?: (piece: string) => void, pieceName?: (piece: string) => string, layers?: string[], quiet?: boolean, onHidden?: (count: number) => void}} opts
   *   quiet: no name on hover. pieceName: what to call an organ or knee piece on hover. layers: loaded first (bones and muscles).
   *   onAim: instead of picking, called with every visible hit of a click on the layers listed in targets, nearest first, and the click's ray.
   *   onHidden: called with how many muscles are hidden by click, after each change.
   */
  constructor(host, opts = {}) {
    this.host = host;
    this.opts = opts;
    this.groups = {};
    this.focusParts = new Set();
    this.helpParts = new Set();
    this.hiddenParts = new Set();
    this.clearedParts = new Set();
    this.overParts = new Set();
    this.tissue = new Map();
    this.hiddenKeys = new Set();
    this.peel = 0;
    this.lit = new Set();
    this.areaMeshes = {};
    this.areaMats = {};
    this.anatomyRequest = 0;
    this.spots = [];
    this.layerOn = { bones: true, muscles: true, joints: false, skin: false, organs: false };
    this.skinOpacity = 1;
    host.classList.add("v3d");
    host.innerHTML = `<canvas aria-label="3D model of the body. Drag to rotate, scroll or pinch to zoom."></canvas>
      <div class="v3d-labels" aria-hidden="true"></div>
      <div class="v3d-status" role="status">Loading the 3D model…</div><div class="v3d-hover" aria-hidden="true"></div>`;
    this.status = host.querySelector(".v3d-status");
    this.hover = host.querySelector(".v3d-hover");
    this.labels = host.querySelector(".v3d-labels");
    const canvas = host.querySelector("canvas");
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.01, 50);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x6b6257, 1.5));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(0.4, 0.6, 1);
    this.camera.add(key);
    this.scene.add(this.camera);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.addEventListener("change", () => this.render());
    /* On touch screens one finger scrolls the page; two fingers turn and pinch-zoom the body. */
    if (Atlas.coarse) {
      this.controls.touches = { ONE: null, TWO: THREE.TOUCH.DOLLY_ROTATE };
      Atlas.twoFingerGestures(canvas, host, "Two fingers to turn and zoom · double-tap to center");
    }
    this.mats = {
      bones: material(COLORS.bones), muscles: material(COLORS.muscles), joints: material(COLORS.joints),
      faded: material(COLORS.muscles, { transparent: true, opacity: 0.12, depthWrite: false }),
      focus: material(COLORS.focus, { emissive: 0x5a1e00 }),
      helper: material(COLORS.helper, { emissive: 0x2a1404 }),
      over: material(COLORS.focus, { transparent: true, opacity: 0.42, depthWrite: false }),
      origin: material(COLORS.origin, { emissive: 0x3a0a00, polygonOffset: true, polygonOffsetFactor: -2 }),
      insertion: material(COLORS.insertion, { emissive: 0x001a3a, polygonOffset: true, polygonOffsetFactor: -2 }),
      litBone: material(COLORS.focus, { emissive: 0x5a1e00 }),
      ligament: material(COLORS.ligament, { emissive: 0x0b2a14 }),
      capsule: material(COLORS.ligament, { transparent: true, opacity: 0.3, depthWrite: false }),
      spot: material(COLORS.spot, { emissive: 0x0a1020, roughness: 0.4 }),
      skin: material(COLORS.skin, { roughness: 0.8 }), shorts: material(COLORS.shorts, { roughness: 0.9 }),
    };
    for (const k in Atlas.ORGAN_SYSTEMS) this.mats["organ:" + k] = material(Atlas.ORGAN_SYSTEMS[k].color, { roughness: 0.5 });
    /* The sinew groups' areas lie over the skin, see-through so its shape shows. */
    for (const g of Atlas.SINEW_GROUPS) {
      this.mats["sinew:" + g.id] = material(g.color, { transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
    }
    new ResizeObserver(() => this.resize()).observe(host);
    this.bindPick(canvas);
    this.ready = this.init();
  }

  async init() {
    const [map, layers] = await loadMaps();
    this.map = map;
    this.superficial = new Set(layers.superficial);
    this.partToMuscle = {};
    for (const id in map) for (const p of map[id].parts) this.partToMuscle[p] ??= id;
    /* A model piece takes the outermost layer of the muscles it belongs to (Atlas.MUSCLE_LAYERS). */
    this.partLayer = {};
    for (const id in map) for (const p of map[id].parts) this.partLayer[p] = Math.min(this.partLayer[p] ?? 3, Atlas.MUSCLE_LAYERS[id]);
    await Promise.all((this.opts.layers || ["bones", "muscles"]).map((l) => this.addLayer(l)));
    const box = new THREE.Box3().setFromObject(this.groups.bones || this.groups.knee);
    this.body = { center: box.getCenter(new THREE.Vector3()), size: box.getSize(new THREE.Vector3()) };
    this.view("front", false);
    this.status.hidden = true;
  }

  async addLayer(name) {
    if (this.groups[name]) return this.groups[name];
    const gltf = await loadLayer(name);
    if (this.groups[name]) return this.groups[name]; // another call added it while this one waited
    const group = gltf.scene.clone(true);
    group.traverse((o) => {
      if (!o.isMesh) return;
      if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
      o.material = name === "attach" ? this.mats.origin
        : name === "skin" ? this.mats[systemOf(o) === "shorts" ? "shorts" : "skin"]
        : name === "organs" ? this.mats["organ:" + systemOf(o)]
        : name === "sinew" ? this.mats["sinew:" + systemOf(o)] : this.mats[name] || this.mats.bones;
      o.userData.layer = name;
    });
    this.scene.add(group);
    this.groups[name] = group;
    if (name === "joints") this.applyLit();
    return group;
  }

  /** Show or hide a whole layer (bones, muscles, joints, skin, organs). */
  async setLayer(name, on) {
    this.layerOn[name] = on;
    if (on) await this.addLayer(name);
    if (this.groups[name]) this.groups[name].visible = on || (name === "joints" && this.litJoints) || (name === "muscles" && this.overParts.size > 0);
    this.render();
  }

  /** How solid the skin is, 0 (gone) to 1; the shorts stay solid. */
  setSkinOpacity(a) {
    this.skinOpacity = a;
    const m = this.mats.skin;
    m.opacity = a;
    m.transparent = a < 1;
    m.depthWrite = a >= 1;
    m.needsUpdate = true;
    this.render();
  }

  /**
   * Peel the muscles: hide every layer outside the given one (0 surface ... 3 deepest). Pieces
   * that belong to no site muscle (tendons, retinacula, small face muscles) count as surface when
   * Z-Anatomy files them as superficial, otherwise as the third layer. The focused muscle stays.
   */
  setPeel(level) {
    this.peel = level;
    this.applyMuscleStyle();
  }

  /** In this mode a click hides the muscle under it instead of opening it. */
  setClickHides(on) {
    this.clickHides = on;
  }

  /** Hide a clicked muscle (every piece of it, both sides), or a piece no site muscle owns, with its mirror. */
  hideHit({ muscle, part }) {
    const names = muscle ? this.map[muscle].parts : [part, part.replace(/\.l$/, ".r"), part.replace(/\.r$/, ".l")];
    names.forEach((n) => this.hiddenParts.add(n));
    this.hiddenKeys.add(muscle || part.replace(/\.[lr]$/, ""));
    this.applyMuscleStyle();
    if (this.opts.onHidden) this.opts.onHidden(this.hiddenKeys.size);
  }

  /** Bring back every muscle hidden by click. */
  showAll() {
    this.hiddenParts.clear();
    this.hiddenKeys.clear();
    this.applyMuscleStyle();
    if (this.opts.onHidden) this.opts.onHidden(0);
  }

  /**
   * Highlight one muscle, show its origin (red) and insertion (blue), and frame it.
   * side ("front" or "back") turns the body to the side the muscle is seen from.
   */
  async focusMuscle(id, opts = {}) {
    return this.focusMuscles(id ? [id] : [], opts);
  }

  /**
   * Highlight several muscles together, such as a muscle group, with their origins and insertions.
   * help: muscles that assist, drawn in a lighter color and framed with the rest.
   * attach false leaves the origins and insertions off, for a whole region at once.
   * turn: when bone hides the muscles from that side, look from one that shows them (openDir),
   * with the rib cage lifted away for a muscle behind it (BEHIND_RIBS) until the next focus.
   */
  async focusMuscles(ids, { frame = true, side = null, help = [], attach = true, reveal = true, turn = false } = {}) {
    await this.ready;
    const ms = ids.map((id) => this.map[id]).filter(Boolean);
    const hs = help.map((id) => this.map[id]).filter(Boolean);
    this.focusId = ms.length === 1 && !hs.length ? ids.find((id) => this.map[id]) : null;
    this.focusParts = new Set(ms.flatMap((m) => m.parts));
    this.helpParts = new Set(hs.flatMap((m) => m.parts).filter((n) => !this.focusParts.has(n)));
    const shown = attach ? ms : [];
    this.colorTissue(attach ? ids : []);
    if (shown.some((m) => m.o.length || m.i.length)) await this.addLayer("attach");
    if (this.groups.attach) {
      const o = new Set(shown.flatMap((m) => m.o)), i = new Set(shown.flatMap((m) => m.i));
      this.groups.attach.traverse((x) => {
        if (!x.isMesh) return;
        const n = partName(x);
        x.visible = o.has(n) || i.has(n);
        x.material = i.has(n) ? this.mats.insertion : this.mats.origin;
      });
    }
    this.clearedParts = new Set();
    this.applyMuscleStyle();
    const lit = this.meshesNamed(this.groups.muscles, new Set([...this.focusParts, ...this.helpParts]));
    const behind = turn && ids.some((id) => BEHIND_RIBS.has(id));
    this.liftRibs(behind);
    const from = behind ? "front" : turn && lit.length ? this.openDir(lit, side ? [side] : ["front", "back"], !side) : side;
    if (ms.length && reveal) this.clearView(lit, this.viewDir(from));
    /* Seen from the client's left, only the left copy matters, so frame that one. */
    if (ms.length && frame) this.frame(from && from.x ? leftCopies(lit) : lit, from);
    this.render();
    return this.focusParts.size > 0;
  }

  /** Color the soft tissue these muscles attach to, such as the iliotibial tract, as their origin or insertion. */
  colorTissue(ids, keep = () => true) {
    this.tissue = new Map(["o", "i"].flatMap((end) => ids.flatMap((id) => Atlas.tissueAt(id, end)).flatMap((t) => t.pieces)
      .filter(keep).map((n) => [n, end === "o" ? this.mats.origin : this.mats.insertion])));
  }

  liftRibs(on) {
    this.groups.bones.traverse((o) => { if (o.isMesh && RIB_CAGE.test(partName(o))) o.visible = !on; });
  }

  /**
   * Until the next focusAnatomy, draw one muscle see-through over the bones, even with the muscles layer
   * off, on one side ("L" or "R"): its whole origin red, its insertion blue.
   * view: "front" or "back", the side it is seen from.
   */
  async showOverBones(id, side, view) {
    const request = ++this.anatomyRequest;
    await Promise.all([this.ready, this.addLayer("attach")]);
    if (request !== this.anatomyRequest) return;
    const m = this.map[id], right = side === "R", far = new RegExp(`\\.([oe]\\d*)?${right ? "l" : "r"}$`);
    const near = (names) => new Set(names.filter((n) => !far.test(n)));
    this.colorAreas([], []);
    for (const [names, mat] of [[m.o, this.mats.origin], [m.i, this.mats.insertion]]) {
      this.meshesNamed(this.groups.attach, near(names)).forEach((x) => { x.visible = true; x.material = mat; x.renderOrder = 0; });
    }
    this.lit = new Set();
    this.applyLit();
    this.setSpots([]);
    this.overParts = near(m.parts);
    this.colorTissue([id], (n) => !far.test(n));
    this.applyMuscleStyle();
    this.liftRibs(BEHIND_RIBS.has(id));
    this.frame(this.meshesNamed(this.groups.muscles, this.overParts), BEHIND_RIBS.has(id) ? "front" : view);
    this.render();
  }

  applyMuscleStyle() {
    const g = this.groups.muscles;
    if (!g) return;
    const over = this.overParts, on = this.layerOn.muscles;
    g.visible = on || over.size > 0;
    const fadeRest = this.ghost || (this.focusParts.size > 0 && this.fade);
    g.traverse((o) => {
      if (!o.isMesh) return;
      const n = partName(o), isFocus = this.focusParts.has(n), isHelp = this.helpParts.has(n);
      const layer = this.partLayer[n] ?? (this.superficial.has(n) ? 0 : 2);
      const tissue = this.tissue.get(n);
      o.visible = over.has(n) || (tissue && over.size > 0) || (on && !this.hiddenParts.has(n) && (Boolean(tissue) || (!this.clearedParts.has(n) && (isFocus || isHelp || layer >= this.peel))));
      o.material = tissue || (over.has(n) ? this.mats.over : isFocus ? this.mats.focus : isHelp ? this.mats.helper : fadeRest ? this.mats.faded : this.mats.muscles);
      o.renderOrder = isFocus || isHelp ? 1 : 0;
    });
    this.render();
  }

  /** Fade the other muscles so a deep muscle shows through. */
  setFade(on) {
    this.fade = on;
    this.applyMuscleStyle();
  }

  /** Draw every muscle faded, so the bones show through them. */
  setGhost(on) {
    this.ghost = on;
    this.applyMuscleStyle();
  }

  /**
   * Light bones and ligaments, mark landmark spots on the bone, and frame them.
   * pieces: model piece names (bones layer or joints layer), named for the client's left.
   * spots: [{p: [x, y, z, nx, ny, nz], label}] on the client's left.
   * side "R" moves everything to the client's right; both lights the pieces on both sides.
   * view ("front" or "back") is where the camera looks from; a single spot is framed close.
   * areas: [{id, o, i}], muscles whose origin (o) or insertion (i) areas to color on these pieces, which
   * then keep their natural color; ends colors them red and blue instead of one color a muscle. Resolves to each muscle's color, or null where the model has no area
   * on them; to undefined when a newer call has taken over.
   */
  async focusAnatomy({ pieces = [], spots = [], side = "L", both = false, view = "front", areas = [] } = {}) {
    const request = ++this.anatomyRequest;
    await Promise.all([this.ready, areas.length && this.addLayer("attach")]);
    if (request !== this.anatomyRequest) return undefined;
    const right = side === "R";
    const names = new Set(pieces.map((n) => (right ? toRight(n) : n)));
    if (both) pieces.forEach((n) => { names.add(n); names.add(toRight(n)); });
    if ([...names].some((n) => !this.meshesNamed(this.groups.bones, new Set([n])).length)) await this.addLayer("joints");
    if (request !== this.anatomyRequest) return undefined;
    if (this.overParts.size) {
      this.overParts = new Set();
      this.tissue = new Map();
      this.applyMuscleStyle();
      this.liftRibs(false);
    }
    const colors = this.colorAreas(areas, pieces);
    const natural = Object.values(colors).some(Boolean);
    this.lit = natural ? new Set([...names].filter((n) => !this.meshesNamed(this.groups.bones, new Set([n])).length)) : names;
    this.applyLit();
    this.setSpots(spots.map(({ p, label }) => ({ p: right ? [-p[0], p[1], p[2], -p[3], p[4], p[5]] : p, label })));
    /* Frame only the chosen side's copies, so both femurs light but the camera stays on one. */
    const own = new Set(pieces.map((n) => (right ? toRight(n) : n)));
    const meshes = [this.groups.bones, this.groups.joints].filter(Boolean).flatMap((g) => this.meshesNamed(g, own));
    if (this.spots.length === 1) this.focusSpot(this.spots[0], view);
    else if (meshes.length || this.spots.length) this.frame(meshes, view, this.spots.map((s) => s.mesh.position));
    this.render();
    return colors;
  }

  /**
   * Color each muscle's attachment areas that lie on these pieces (on either side) and hide the rest.
   * The muscle map lists the bones each area lies on.
   * Muscles that share an area, as the erector spinae do, share its color.
   */
  colorAreas(areas, pieces) {
    this.areaMeshes = {};
    if (!this.groups.attach) return {};
    this.groups.attach.traverse((o) => { if (o.isMesh) o.visible = false; });
    const both = new Set([...pieces, ...pieces.map(toRight)]);
    const on = (m, names) => this.meshesNamed(this.groups.attach, new Set(names.filter((n) => m.on[n].some((b) => both.has(b)))));
    const used = new Map(), out = {};
    for (const { id, o, i, ends } of areas) {
      const m = this.map[id];
      out[id] = null;
      if (!m) continue;
      const meshes = on(m, [...(o ? m.o : []), ...(i ? m.i : [])]);
      if (!meshes.length) continue;
      const k = used.get(meshes.find((x) => used.has(x))) ?? new Set(used.values()).size % AREA_COLORS.length;
      meshes.forEach((x) => { if (!used.has(x)) used.set(x, k); x.visible = true; x.renderOrder = 0; x.userData.area = used.get(x); x.material = !ends ? this.areaMat(used.get(x)) : m.o.includes(partName(x)) ? this.mats.origin : this.mats.insertion; });
      this.areaMeshes[id] = meshes;
      out[id] = "#" + AREA_COLORS[k].toString(16).padStart(6, "0");
    }
    return out;
  }

  /* Areas lie on the bone, so each is drawn a little in front of it, and in front of the colors before it. */
  areaMat(k, dim = false) {
    return this.areaMats[k + (dim ? "d" : "")] ??= material(dim ? 0xb9b2a4 : AREA_COLORS[k],
      { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 - k / 2, polygonOffsetUnits: -20 });
  }

  /** Keep one muscle's attachment areas in color and gray the others; null colors them all. */
  highlightArea(id) {
    const own = new Set(id ? this.areaMeshes[id] : []);
    for (const meshes of Object.values(this.areaMeshes)) {
      for (const x of meshes) {
        x.material = this.areaMat(x.userData.area, own.size > 0 && !own.has(x));
        x.renderOrder = own.has(x) ? 1 : 0;
      }
    }
    this.render();
  }

  /** Turn to a muscle's attachment area when bone hides it from the current view. side: "L" or "R". */
  faceArea(id, side) {
    const left = leftCopies(this.areaMeshes[id]), right = side === "R";
    const flip = (d) => (right ? new THREE.Vector3(-d.x, d.y, d.z) : d);
    const now = flip(this.viewDir());
    const dir = this.openDir(left, [now, "front", "back"]);
    if (dir.distanceTo(now) < 0.001) return;
    const names = new Set(left.map((m) => (right ? partName(m).replace(/l$/, "r") : partName(m))));
    this.frame(this.meshesNamed(this.groups.attach, names), flip(dir));
  }

  /* Lit bones turn orange; lit ligaments show alone in green, with joint capsules see-through. */
  applyLit() {
    const lit = this.lit;
    this.groups.bones.traverse((o) => { if (o.isMesh) o.material = lit.has(partName(o)) ? this.mats.litBone : this.mats.bones; });
    const j = this.groups.joints;
    if (!j) return;
    let any = false;
    j.traverse((o) => {
      if (!o.isMesh) return;
      const n = partName(o), on = lit.has(n);
      any ||= on;
      o.material = !on ? this.mats.joints : n.startsWith("Articular capsule") ? this.mats.capsule : this.mats.ligament;
    });
    this.litJoints = any;
    j.traverse((o) => { if (o.isMesh) o.visible = !any || lit.has(partName(o)); });
    j.visible = this.layerOn.joints || any;
  }

  /** Replace the landmark dots and their labels. */
  setSpots(spots) {
    for (const s of this.spots) { this.scene.remove(s.mesh); s.el.remove(); }
    const dot = (this.spotGeo ??= new THREE.SphereGeometry(0.0055, 14, 10));
    const rim = (this.spotRim ??= new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.BackSide }));
    this.spots = spots.map(({ p, label }) => {
      const mesh = new THREE.Mesh(dot, this.mats.spot);
      const shell = new THREE.Mesh(dot, rim);
      shell.scale.setScalar(1.4);
      mesh.add(shell);
      const normal = new THREE.Vector3(p[3], p[4], p[5]);
      mesh.position.set(p[0], p[1], p[2]).addScaledVector(normal, 0.002);
      this.scene.add(mesh);
      const el = document.createElement("span");
      el.textContent = label;
      this.labels.append(el);
      return { mesh, normal, el };
    });
  }

  /* One landmark, close up: the view blends its surface normal with the front or back of the body. */
  focusSpot(spot, view) {
    const target = spot.mesh.position.clone();
    const dir = spot.normal.clone().add(new THREE.Vector3(0, 0, view === "back" ? -1.2 : 1.2));
    dir.y *= 0.4;
    this.tween(target, target.clone().add(dir.normalize().multiplyScalar(0.6)));
  }

  meshesNamed(group, names) {
    const out = [];
    group.traverse((o) => { if (o.isMesh && names.has(partName(o))) out.push(o); });
    return out;
  }

  /** The direction from the target to the camera: a vector, straight in from the front or back, or the current view. */
  viewDir(side) {
    if (Array.isArray(side)) return new THREE.Vector3(...side).normalize();
    return side && side.isVector3 ? side.clone().normalize() : side ? new THREE.Vector3(0, 0, side === "back" ? -1 : 1)
      : this.camera.position.clone().sub(this.controls.target).normalize();
  }

  /**
   * The direction to see lit pieces from: the first of the given sides where at least half of
   * them shows past the bones, else the first of OPEN_DIRS that does. Other muscles don't
   * count, since clearView hides the ones in the way.
   * rank: try the given sides in order of how much they show, not in the order given.
   */
  openDir(lit, sides, rank = false) {
    this.scene.updateMatrixWorld();
    const own = leftCopies(lit), targets = [...own];
    this.groups.bones.traverse((o) => { if (o.isMesh && o.visible) targets.push(o); });
    const samples = own.flatMap((m) => {
      const pos = m.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / Math.max(4, Math.ceil(24 / own.length))));
      return Array.from({ length: Math.ceil(pos.count / step) }, (_, k) => new THREE.Vector3().fromBufferAttribute(pos, k * step).applyMatrix4(m.matrixWorld));
    });
    const ray = new THREE.Raycaster();
    const seen = (dir) => samples.filter((p) => {
      ray.set(p.clone().addScaledVector(dir, 2), dir.clone().negate());
      const hit = ray.intersectObjects(targets, false)[0];
      return hit && own.includes(hit.object);
    }).length / samples.length;
    const usual = sides.map((x) => this.viewDir(x));
    if (rank) {
      const shows = new Map(usual.map((d) => [d, seen(d)]));
      usual.sort((a, b) => shows.get(b) - shows.get(a));
    }
    let best = null;
    for (const dir of [...usual, ...OPEN_DIRS]) {
      const share = seen(dir);
      if (share >= 0.5) return dir;
      /* An unusual angle has to show a good deal more to be worth turning to. */
      if (!best || share > best.share + (usual.includes(dir) ? 0 : 0.3)) best = { dir, share };
    }
    return best.dir;
  }

  /**
   * Hide the muscles that lie between the camera direction and the lit muscles, so a deep muscle
   * is seen whatever its layer. Rays run from in front of sample points on the lit muscles back
   * toward them; any other visible muscle a ray crosses before it reaches a lit muscle is hidden
   * until the next focus. Muscles beside the lit ones stay, for context.
   */
  clearView(lit, dir) {
    if (!lit.length) return;
    this.scene.updateMatrixWorld();
    const litSet = new Set(lit), box = new THREE.Box3();
    lit.forEach((m) => box.expandByObject(m));
    const reach = box.getSize(new THREE.Vector3()).length() + 2;
    /* Only muscles whose box overlaps the lit box can cover it, which keeps the ray tests few. */
    const near = [];
    this.groups.muscles.traverse((o) => {
      if (!o.isMesh || !o.visible || litSet.has(o)) return;
      if (new THREE.Box3().setFromObject(o).intersectsBox(box)) near.push(o);
    });
    if (!near.length) return;
    const ray = new THREE.Raycaster(), v = new THREE.Vector3(), back = dir.clone().negate();
    const per = Math.max(8, Math.ceil(120 / lit.length));
    const cleared = new Set();
    for (const m of lit) {
      const pos = m.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / per));
      for (let k = 0; k < pos.count; k += step) {
        v.fromBufferAttribute(pos, k).applyMatrix4(m.matrixWorld);
        ray.set(v.clone().addScaledVector(dir, reach), back);
        for (const hit of ray.intersectObjects([...near, ...lit], false)) {
          /* A ray that grazes the edge of the lit muscle can miss it; nothing past the sampled point is in front. */
          if (litSet.has(hit.object) || hit.distance > reach) break;
          cleared.add(partName(hit.object));
        }
      }
    }
    if (!cleared.size) return;
    this.clearedParts = cleared;
    this.applyMuscleStyle();
  }

  /** Point the camera at a set of meshes (and extra points), from the given side or the current direction. */
  frame(meshes, side = null, points = [], least = 0.25) {
    if (!meshes.length && !points.length) return;
    const box = new THREE.Box3();
    meshes.forEach((m) => box.expandByObject(m));
    points.forEach((p) => box.expandByPoint(p));
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3()).length();
    const dir = this.viewDir(side);
    const dist = Math.max(size, least) / (2 * Math.tan((this.camera.fov * Math.PI) / 360)) * 1.15;
    this.tween(center, center.clone().add(dir.multiplyScalar(dist)));
  }

  /** The whole body from the front, back, the client's left or right side (left is +x), or along a direction [x, y, z]. */
  view(side, animate = true) {
    if (!this.body) return;
    const { center, size } = this.body;
    const dist = (size.y / (2 * Math.tan((this.camera.fov * Math.PI) / 360))) * 1.08;
    const dir = Array.isArray(side) ? side : { front: [0, 0, 1], back: [0, 0, -1], left: [1, 0, 0], right: [-1, 0, 0] }[side];
    const pos = center.clone().add(new THREE.Vector3(...dir).multiplyScalar(dist));
    if (animate) this.tween(center.clone(), pos);
    else { this.controls.target.copy(center); this.camera.position.copy(pos); this.controls.update(); }
  }

  tween(target, position) {
    const t0 = performance.now(), dur = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450;
    const fromT = this.controls.target.clone(), fromP = this.camera.position.clone();
    cancelAnimationFrame(this.anim);
    const step = (now) => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1, e = 1 - Math.pow(1 - k, 3);
      this.controls.target.lerpVectors(fromT, target, e);
      this.camera.position.lerpVectors(fromP, position, e);
      this.controls.update();
      if (k < 1) this.anim = requestAnimationFrame(step);
    };
    this.anim = requestAnimationFrame(step);
  }

  /* A click that didn't drag picks the muscle under the pointer; hovering names it. */
  bindPick(canvas) {
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    let down = null;
    const aim = (e) => {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, this.camera);
    };
    const hit = (e) => {
      aim(e);
      if (this.opts.onAim) return { hits: ray.intersectObjects(this.opts.targets.map((t) => this.groups[t]), true).filter((x) => x.object.visible), ray: ray.ray.clone() };
      /* Points sit on the surface, so test them first; then the muscles under them. */
      if (this.groups.points && this.groups.points.visible) {
        const p = ray.intersectObjects([this.groups.points], true).find((x) => x.object.visible);
        if (p) return { point: p.object.userData.point, mesh: p.object };
      }
      /* A solid skin, and the organs, cover what lies under them. */
      const skin = this.skinOpacity >= SKIN_BLOCKS && this.groups.skin;
      const targets = [skin, this.groups.organs, this.groups.knee, this.groups.muscles, this.opts.onBone && this.groups.bones].filter((g) => g && g.visible);
      const h = ray.intersectObjects(targets, true).find((x) => x.object.visible && ![this.mats.faded, this.mats.over].includes(x.object.material));
      if (h && h.object.userData.layer === "skin") return null;
      if (h && ["organs", "knee"].includes(h.object.userData.layer)) return { organ: partName(h.object) };
      if (h && h.object.userData.layer === "bones") return { bone: partName(h.object) };
      const part = h && partName(h.object), id = part && this.partToMuscle[part];
      /* Hiding works on any piece; opening needs a site muscle. */
      return id || (part && this.clickHides) ? { muscle: id, part } : null;
    };
    const pick = (h) => {
      if (h && h.hits) this.opts.onAim(h.hits, h.ray);
      else if (h && h.point && this.opts.onPoint) {
        this.picked = h.mesh; // focusPoint frames this copy of a bilateral point
        this.opts.onPoint(h.point);
      }
      else if (h && h.part && this.clickHides) this.hideHit(h);
      else if (h && h.muscle && this.opts.onPick) this.opts.onPick(h.muscle);
      else if (h && h.bone) this.opts.onBone(h.bone);
      else if (h && h.organ && this.opts.onPiece) this.opts.onPiece(h.organ);
    };
    /*
     * On a touch screen a double tap centers the view on the spot tapped: the phone's way to
     * pan, since two fingers turn the body. A single tap waits out the double-tap window first,
     * so the first tap of a double tap doesn't also pick.
     */
    let lastTap = null, tapTimer = null;
    canvas.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; });
    canvas.addEventListener("pointerup", (e) => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
      if (e.pointerType !== "touch" || !Atlas.coarse) { pick(hit(e)); return; }
      const now = performance.now();
      if (lastTap && now - lastTap.t < DOUBLE_TAP_MS && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) {
        clearTimeout(tapTimer);
        lastTap = null;
        aim(e);
        this.centerOn(ray);
        return;
      }
      const h = hit(e);
      lastTap = { t: now, x: e.clientX, y: e.clientY };
      tapTimer = setTimeout(() => { lastTap = null; pick(h); }, DOUBLE_TAP_MS);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (e.buttons || !this.map || this.opts.quiet) return;
      const h = hit(e);
      const p = h && h.point && Atlas.POINTS[h.point];
      const m = h && h.muscle && Atlas.MUSCLES.find((x) => x.id === h.muscle);
      const b = h && h.bone && h.bone.replace(/\.[lr]$/, "");
      const organ = h && h.organ && (this.opts.pieceName || ((n) => n.replace(/\.[lrj]$/, "")))(h.organ);
      const piece = h && h.part && !m && h.part.replace(/\.[lr]$/, "");
      const name = p ? `${p.code || p.id} ${Atlas.pointName(p)}` : m ? m.n : piece || b || organ || "";
      const pickable = (p && this.opts.onPoint) || (m && this.opts.onPick) || (h && h.part && this.clickHides) || b || (h && h.organ && this.opts.onPiece);
      this.hover.textContent = h && h.part && this.clickHides ? `Hide ${name}` : name;
      this.hover.hidden = !name;
      canvas.style.cursor = pickable ? "pointer" : "grab";
    });
    canvas.addEventListener("pointerleave", () => { this.hover.hidden = true; });
  }

  /** Glide the view so the first visible surface along the ray sits at the center; the distance stays. */
  centerOn(ray) {
    const shown = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
    const groups = [this.groups.points, this.groups.skin, this.groups.organs, this.groups.knee, this.groups.muscles, this.groups.bones, this.groups.joints].filter(Boolean);
    const h = ray.intersectObjects(groups, true).find((x) => shown(x.object) && ![this.mats.faded, this.mats.over].includes(x.object.material));
    if (!h) return;
    const shift = h.point.clone().sub(this.controls.target);
    this.tween(this.controls.target.clone().add(shift), this.camera.position.clone().add(shift));
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.host;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.render();
  }

  render() {
    /* Points keep a readable size on screen: they grow as the camera backs away, up to 2x. */
    if (this.groups.points) {
      const k = Math.min(2, Math.max(1, this.camera.position.distanceTo(this.controls.target) / 1.1));
      this.groups.points.children.forEach((m) => m.scale.setScalar((m.userData.base || 1) * k));
    }
    this.renderer.render(this.scene, this.camera);
    this.placeLabels();
  }

  /*
   * Labels (landmark spots, point names, kata line numbers) follow their anchors on screen, and
   * hide once the surface under the anchor turns well away from the camera; a spot on the side
   * of a bone, seen edge-on, keeps its label. A tag's want() decides whether it shows at all.
   */
  placeLabels() {
    const tags = [...this.spots, ...(this.ptTags || [])];
    if (!tags.length) return;
    const { clientWidth: w, clientHeight: h } = this.host, v = new THREE.Vector3();
    const near = this.camera.position.distanceTo(this.controls.target) < LABEL_DIST;
    for (const t of tags) {
      if (t.want && !t.want(near)) { t.el.hidden = true; continue; }
      const facing = t.normal.dot(v.copy(this.camera.position).sub(t.mesh.position).normalize()) > -0.3;
      v.copy(t.mesh.position).project(this.camera);
      t.el.hidden = !facing || v.z > 1;
      t.el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`;
    }
  }

  /** A label element in the overlay; cls styles point names and kata line numbers apart from landmarks. */
  tag(text, cls = "") {
    const el = document.createElement("span");
    el.textContent = text;
    if (cls) el.className = cls;
    this.labels.append(el);
    return el;
  }

  /* ---------- Points and channels (data from docs/js/data/body-3d.js) ---------- */

  /** Build the point and channel layers once, coloured by each channel's element. */
  showBody() {
    if (this.groups.points) return;
    const css = getComputedStyle(document.documentElement);
    const colorOf = (code) => {
      const c = Atlas.CHANNELS[code];
      const v = c && c.el ? Atlas.ELEMENTS[c.el].color : "--extra";
      return new THREE.Color(css.getPropertyValue(v).trim() || "#7a4e9e");
    };
    this.ptMats = {};
    const ptMat = (code, course) => {
      const k = code + course;
      return (this.ptMats[k] ??= material(colorOf(code), { emissive: colorOf(code).multiplyScalar(0.25), roughness: 0.4 }));
    };
    const big = new THREE.SphereGeometry(0.0062, 14, 10), small = new THREE.SphereGeometry(0.0045, 12, 8);
    this.selMat = material(0xffffff, { emissive: 0x444444, roughness: 0.3 });
    /* A slightly larger white back-face shell outlines each dot, so it reads against any muscle colour. */
    const rim = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.BackSide });
    const points = new THREE.Group();
    this.pointMeshes = {};
    for (const id in Atlas.P3D) {
      const p = Atlas.POINTS[id], course = Atlas.isCourse(p);
      this.pointMeshes[id] = Atlas.P3D[id].map(([x, y, z, nx, ny, nz]) => {
        const m = new THREE.Mesh(course ? big : small, ptMat(p.ch || "", course));
        const shell = new THREE.Mesh(m.geometry, rim);
        shell.scale.setScalar(1.35);
        shell.raycast = () => {}; // picking uses the dot itself
        m.add(shell);
        m.position.set(x + nx * 0.003, y + ny * 0.003, z + nz * 0.003);
        m.userData.point = id;
        m.userData.normal = new THREE.Vector3(nx, ny, nz);
        points.add(m);
        return m;
      });
    }
    /* Each copy of a point gets a name tag, shown when zoomed in or when labels are forced on. */
    this.ptTags = Object.entries(this.pointMeshes).flatMap(([id, ms]) => ms.map((mesh) => ({
      mesh, normal: mesh.userData.normal, el: this.tag(Atlas.POINTS[id].code || id, "v3d-pt"),
      want: (near) => mesh.visible && (this.labelsOn || near),
    })));
    /* Arrowheads are wider than the 3.4 mm line and paler than it, so they stand out along it. */
    const arrow = new THREE.ConeGeometry(0.0078, 0.02, 10);
    this.flows = [];
    const channels = new THREE.Group();
    this.chMeshes = {};
    for (const code in Atlas.CH3D) {
      const color = colorOf(code);
      const thin = material(color, { emissive: color.clone().multiplyScalar(0.3) });
      const flowMat = material(color.clone().lerp(new THREE.Color(0xffffff), 0.55), { emissive: color.clone().multiplyScalar(0.35) });
      this.chMeshes[code] = Atlas.CH3D[code].map((line) => {
        const curve = new THREE.CatmullRomCurve3(line.map((q) => new THREE.Vector3(...q)));
        const segs = Math.max(8, line.length * 2);
        const g = new THREE.Group();
        g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, segs, 0.0034, 6), thin));
        /* Arrowheads along the line show which way Qi flows; they travel when flow is on. */
        const length = curve.getLength(), n = Math.max(2, Math.floor(length / FLOW_GAP));
        const flow = new THREE.InstancedMesh(arrow, flowMat, n);
        flow.userData = { flow: true, curve, length, n, reverse: false, code };
        flow.raycast = () => {};
        g.add(flow);
        this.flows.push(flow);
        channels.add(g);
        return g;
      });
    }
    this.scene.add(points, channels);
    this.groups.points = points;
    this.groups.channels = channels;
    this.channelLayer = "primary";
    this.hlPts = new Set();
    this.flowOn = false;
    this.flowStart = performance.now();
    this.applyBody();
  }

  /** Move the arrowheads along their channels; t is seconds since flow started. */
  placeFlow(t) {
    const dummy = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), tan = new THREE.Vector3();
    /* A frame's timestamp can fall just before flowStart; a negative shift would put arrows off the line. */
    const shift = (Math.max(0, t) * FLOW_SPEED) % FLOW_GAP;
    for (const f of this.flows) {
      if (!f.visible) continue;
      const { curve, length, n, reverse, code } = f.userData;
      const cut = this.channelLayer === "sinew" ? this.sinewCuts?.[Atlas.sinewGroup(code)?.id] : null;
      for (let i = 0; i < n; i++) {
        let u = ((i * FLOW_GAP + shift) % length) / length;
        if (reverse) u = 1 - u;
        curve.getPointAt(u, dummy.position);
        curve.getTangentAt(u, tan);
        if (reverse) tan.negate();
        dummy.quaternion.setFromUnitVectors(up, tan);
        /* In the sinew layer an arrow outside its group's area (as cut in sinew.glb) shrinks away. */
        const y = dummy.position.y;
        dummy.scale.setScalar(cut && ((cut.below && y > cut.below) || (cut.skip && y > cut.skip[0] && y < cut.skip[1])) ? 0 : 1);
        dummy.updateMatrix();
        f.setMatrixAt(i, dummy.matrix);
      }
      f.instanceMatrix.needsUpdate = true;
    }
  }

  /**
   * Show the flow arrows, moving unless the reader prefers reduced motion. The model then
   * redraws every frame, so the loop pauses while the page or the viewer is hidden.
   */
  setFlow(on) {
    this.flowOn = on;
    this.applyBody();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.placeFlow(0);
    this.render();
    if (!on || still || this.flowLoop) return;
    const tick = (now) => {
      if (!this.flowOn || this.disposed) { this.flowLoop = null; return; }
      /* About 30 frames a second is smooth enough for slow arrows and spares phone batteries. */
      if (!document.hidden && this.host.offsetParent && now - (this.flowDrawn || 0) >= 32) {
        this.flowDrawn = now;
        this.placeFlow((now - this.flowStart) / 1000);
        this.render();
      }
      this.flowLoop = requestAnimationFrame(tick);
    };
    this.flowLoop = requestAnimationFrame(tick);
  }

  /** The sinew groups' areas in the sinew layer, each while any of its channels shows; loaded on first use. */
  showSinew() {
    const on = this.channelLayer === "sinew";
    if (on && !this.groups.sinew) {
      if (!this.sinewLoading) this.sinewLoading = this.addLayer("sinew").then(() => this.applyBody());
      return;
    }
    if (!this.groups.sinew) return;
    if (!this.sinewCuts) {
      this.sinewCuts = {};
      this.groups.sinew.traverse((o) => { if (o.isMesh) this.sinewCuts[systemOf(o)] = { below: o.userData.below ?? o.parent?.userData.below, skip: o.userData.skip ?? o.parent?.userData.skip }; });
    }
    this.groups.sinew.traverse((o) => {
      if (!o.isMesh) return;
      const g = Atlas.SINEW_GROUPS.find((x) => x.id === systemOf(o));
      o.visible = on && (!this.chSet || g.chs.some((c) => this.chSet.has(c)));
    });
  }

  /** Show or hide the channel lines; the points stay. */
  setLines(on) {
    if (this.linesOn === on) return;
    this.linesOn = on;
    this.applyBody();
  }

  /** Force every visible point's name on, as the 2D "Always show labels" does. */
  setPointLabels(on) {
    this.labelsOn = on;
    this.render();
  }

  setBody({ channels, pointFilter, layer, highlightChs, highlightPts, selected } = {}) {
    if (channels !== undefined) this.chSet = channels;
    if (pointFilter !== undefined) this.ptFilter = pointFilter;
    if (layer !== undefined) this.channelLayer = layer;
    if (highlightChs !== undefined) this.hlChs = new Set(highlightChs);
    if (highlightPts !== undefined) this.hlPts = new Set(highlightPts);
    if (selected !== undefined) this.selected = selected;
    this.applyBody();
  }

  applyBody() {
    if (!this.groups.points) return;
    const hlCh = this.hlChs && this.hlChs.size ? this.hlChs : null;
    for (const code in this.chMeshes) {
      const on = !this.chSet || this.chSet.has(code);
      const dim = hlCh && !hlCh.has(code);
      for (const g of this.chMeshes[code]) {
        /* Du and Ren belong to no sinew group, so the sinew layer leaves them out. */
        g.visible = on && this.linesOn !== false && (this.channelLayer !== "sinew" || Boolean(Atlas.sinewGroup(code)));
        g.children.forEach((m) => {
          if (m.userData.flow) {
            /* As in 2D: the primary layer flows with the primary channel, the sinew layer its own way. */
            m.visible = this.flowOn;
            m.userData.reverse = this.channelLayer === "sinew" && Boolean(Atlas.CHANNELS[code].sinewReverse);
            return;
          }
          m.visible = this.channelLayer !== "sinew";
          const transparent = Boolean(dim);
          m.material.opacity = dim ? 0.25 : 1;
          if (m.material.transparent !== transparent) { m.material.transparent = transparent; m.material.needsUpdate = true; }
        });
      }
    }
    this.showSinew();
    if (this.flowOn) this.placeFlow(this.flowLoop ? (performance.now() - this.flowStart) / 1000 : 0);
    // Points live on the primary channels, so the sinew-only layer hides them, as in 2D.
    const showPts = this.channelLayer !== "sinew";
    for (const id in this.pointMeshes) {
      const pass = showPts && (!this.ptFilter || this.ptFilter(Atlas.POINTS[id]));
      const hl = this.hlPts && this.hlPts.has(id);
      for (const m of this.pointMeshes[id]) {
        m.visible = pass || id === this.selected;
        m.userData.base = id === this.selected ? 1.9 : hl ? 1.4 : 1;
        m.material = id === this.selected ? this.selMat : this.ptMats[(Atlas.POINTS[id].ch || "") + Atlas.isCourse(Atlas.POINTS[id])];
      }
    }
    this.render();
  }

  /**
   * Turn the camera toward a point: the copy just clicked on the model, otherwise the
   * client's left copy when there are two. The view direction blends the surface
   * normal with the figure the point is drawn on, so a point on the side of the hand
   * is seen from slightly behind, not edge-on.
   */
  focusPoint(id, dist = 0.85) {
    const ms = this.pointMeshes && this.pointMeshes[id];
    if (!ms || !ms.length) return;
    const m = ms.includes(this.picked) ? this.picked : ms.find((x) => x.position.x >= 0) || ms[0];
    const target = m.position.clone();
    const axis = new THREE.Vector3(0, 0, Atlas.POINTS[id].v === "back" ? -1 : 1);
    const dir = m.userData.normal.clone().add(axis.multiplyScalar(1.2));
    dir.y *= 0.4; // keep the camera near eye level instead of looking straight down
    this.tween(target, target.clone().add(dir.normalize().multiplyScalar(dist)));
  }

  /**
   * Frame a kata or atlas region: [x, height, z of the surface, radius] from Atlas.REG3D.
   * The camera looks from the front (+z) or the back (-z) of the body.
   */
  focusRegion([x, y, z, r], side) {
    const target = new THREE.Vector3(x, y, z);
    const dist = (Math.max(r, 0.12) / Math.tan((this.camera.fov * Math.PI) / 360)) * 1.1;
    this.tween(target, target.clone().add(new THREE.Vector3(0, 0, side === "back" ? -dist : dist)));
  }

  /** Release the WebGL context; browsers allow only a few at once. */
  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.anim);
    cancelAnimationFrame(this.flowLoop);
    this.controls.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  /** Show a failure in place of the model, with the reason for the developer in the console. */
  fail(err) {
    console.error("3D viewer failed", err);
    this.status.hidden = false;
    this.status.classList.add("v3d-error");
    this.status.textContent = `The 3D model couldn't load. Check your connection and reload${this.opts.only3d ? "" : ", or switch to the 2D view"}.`;
  }
}
