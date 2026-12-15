/*
 * The Quizzes' Find it mode: a palpable landmark, a bone or an organ is named, and you click
 * where it is on the 3D body. Any click from afar zooms in there, so it takes two clicks to answer.
 * Atlas.FIND holds the questions by kind, and Atlas.FindBody the body they are asked on;
 * study.js keeps the score and the card.
 */
window.Atlas = window.Atlas || {};

(function () {
  const esc = (s) => Atlas.esc(s);
  const pieceOf = (mesh) => mesh.userData.name ?? mesh.name;
  /* Pieces are listed for the client's left. */
  const toLeft = (piece) => piece.replace(/\.r$/, ".l");

  /* How near a landmark a click must land, in metres. */
  const NEAR = 0.02;
  /*
   * Landmarks that are more than one spot. The handbook gives the iliac crest and the scapular spine
   * as whole ridges (4.64), so path follows each along the bone, and a click anywhere on it counts;
   * near widens the infraspinous fossa to the hollow it fills. Same coordinates as Atlas.LM3D.
   */
  const SHAPES = {
    iliac_crest: { path: [[0.1206, 0.945, 0.0559], [0.1217, 0.9825, 0.028], [0.1247, 0.9957, 0.0135], [0.1183, 1.0054, -0.0042], [0.096, 1.0119, -0.0276],
      [0.0607, 0.9936, -0.0574], [0.0536, 0.982, -0.0705], [0.0383, 0.9491, -0.0819]] },
    scap_spine: { path: [[0.0904, 1.3733, -0.1001], [0.111, 1.3838, -0.0935], [0.1336, 1.3978, -0.0807], [0.1544, 1.4014, -0.072]] },
    infra_fossa: { near: 0.035 },
  };
  /* Closer than this (metres) to what it looks at, the camera is near enough to take an answer. */
  const CLOSE = 0.9, ZOOM = 0.6;
  /* At least this much of the body (metres) shows around an organ in its answer. */
  const AROUND = 0.45;
  /* Bones best seen from behind. */
  const BACK_BONES = /Occipital|Atlas|Axis|vertebrae|Sacrum|Coccyx|Scapula|Ulna|Calcaneus|Talus/;

  function toSegment([x, y, z], [ax, ay, az], [bx, by, bz]) {
    const d = [bx - ax, by - ay, bz - az], len = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
    const t = Math.max(0, Math.min(1, ((x - ax) * d[0] + (y - ay) * d[1] + (z - az) * d[2]) / len));
    return Math.hypot(x - ax - t * d[0], y - ay - t * d[1], z - az - t * d[2]);
  }
  /** Metres from a spot on the body to a landmark, on whichever side of the body the spot is. */
  function distance(id, [x, y, z]) {
    const at = [Math.abs(x), y, z], path = SHAPES[id] && SHAPES[id].path, p = Atlas.LM3D[id].p;
    return path ? Math.min(...path.slice(1).map((b, i) => toSegment(at, path[i], b))) : Math.hypot(at[0] - Math.abs(p[0]), at[1] - p[1], at[2] - p[2]);
  }
  const near = (id) => (SHAPES[id] && SHAPES[id].near) || NEAR;

  const LANDMARKS = Object.keys(Atlas.LANDMARKS).filter((id) => Atlas.LANDMARKS[id].palp);
  const BONES = Atlas.BONES.filter((b) => Atlas.BONE3D[b.name].length);
  /* A piece's bone: the one with the fewest pieces, so the ilium is the ilium and not the hip bone. */
  const boneOf = (piece) => BONES.filter((b) => Atlas.BONE3D[b.name].includes(piece)).sort((a, b) => Atlas.BONE3D[a.name].length - Atlas.BONE3D[b.name].length)[0];
  /* These lie inside the skull, where the bones around them leave next to nothing to click. */
  const INNER = new Set(["Ethmoid", "Lacrimal", "Inferior nasal concha", "Vomer", "Palatine"]);
  const organOf = (piece) => Atlas.ORGAN_LIST.find((o) => o.parts.includes(piece));

  const question = (kind, id, name, exam, how, more) => ({ id: `${kind}-${id}`, exam, miss: name, make: () => ({
    prompt: `Find it: <b>${esc(name)}</b>`, find: { kind, id }, more, sub: `${how} The first click zooms in, and the next one answers.` }) });
  const open = (hash, name) => `<div><a class="chip" href="#${hash}">Open ${esc(name)} in Anatomy</a></div>`;

  Atlas.FIND = {
    landmark: LANDMARKS.map((id) => {
      const l = Atlas.LANDMARKS[id];
      return question("landmark", id, l.n, true, "Click the spot on the skeleton, on either side.",
        () => `<div class="d-section"><h4>${esc(l.n)}</h4>${Atlas.deckCard("lm:" + id)}<div class="src">Handbook 4.64</div>${open("lm-" + id, "it")}</div>`);
    }),
    bone: BONES.filter((b) => !INNER.has(b.name)).map((b) => question("bone", b.name, b.name, !Atlas.BONES_OFF_EXAM.has(b.name), "Click it on the skeleton.",
      () => `<div class="d-section"><h4>${esc(b.name)}</h4><p style="margin:0">${esc(b.notes)}</p><div class="src">Netter plate ${esc(b.plate)}</div>${open("bone-" + encodeURIComponent(b.name), "it")}</div>`)),
    organ: Atlas.ORGAN_LIST.map((o) => question("organ", o.id, o.n, true, "Click where it sits, even if another organ covers it.",
      () => `<div class="d-section"><h4>${esc(o.n)}</h4><p style="margin:0">${esc(o.where)}</p><div class="src">${esc(o.ref)}</div>${open("organ-" + o.id, "it")}</div>`)),
  };

  /* Each kind's judgment of a click: hits are the model pieces under it, nearest first. */
  const JUDGE = {
    landmark(id, hits) {
      const at = hits[0].point.toArray(), d = distance(id, at);
      if (d <= near(id)) return { ok: true, t: "Right on it." };
      const other = LANDMARKS.find((k) => k !== id && distance(k, at) <= near(k));
      return { ok: false, t: other ? `That is the ${Atlas.LANDMARKS[other].n}.` : `About ${Math.max(1, Math.round(d * 100))} cm off at life size.` };
    },
    bone(name, hits) {
      const piece = hits[0].piece;
      return Atlas.BONE3D[name].includes(piece) ? { ok: true, t: "That's it." } : { ok: false, t: `That is the ${boneOf(piece).name}.` };
    },
    organ(id, hits) {
      const under = [...new Set(hits.map((h) => organOf(h.piece)))];
      return under.some((o) => o.id === id) ? { ok: true, t: "That's where it sits." } : { ok: false, t: `That is the ${under[0].n}.` };
    },
  };

  /** The 3D body a Find it question is asked on. onAnswer({ ok, t }) is called with each answer. */
  Atlas.FindBody = class {
    constructor(host, onAnswer) {
      this.host = host;
      this.onAnswer = onAnswer;
      this.find = null; // the question on show: { kind, id }
      this.open = false; // whether it still takes an answer
      this.layer = null;
      this.v = null;
    }

    /** Ask a question on a blank body, seen whole from the front. */
    async ask(find) {
      this.find = find;
      this.open = true;
      this.click = null;
      const layer = find.kind === "organ" ? "organs" : "bones";
      if (layer !== this.layer) await this.build(layer);
      /* Another question may have been asked while the body loaded; it draws itself. */
      if (!this.v || this.find !== find || !this.open) return;
      this.blank();
    }

    async build(layer) {
      this.layer = layer;
      if (this.v) this.v.dispose();
      this.v = this.organs = null;
      const v = await Atlas.load3D(this.host, { quiet: true, only3d: true, layers: layer === "organs" ? ["bones", "organs"] : ["bones"],
        targets: layer, onAim: (hits, ray) => this.aim(hits, ray) });
      if (!v || !(await v.loaded)) return;
      if (this.layer !== layer) { v.dispose(); return; }
      this.v = v;
      if (layer === "organs") this.organs = Atlas.organBody(v);
      if (this.open) this.blank(); else this.reveal();
    }

    blank() {
      if (this.organs) { this.organs.paint({ item: null }); this.organs.turn("front"); this.v.render(); return; }
      this.v.focusAnatomy();
      this.v.view("front");
    }

    aim(all, ray) {
      if (!this.open) return;
      const { camera, controls } = this.v, away = camera.position.clone().sub(controls.target);
      if (away.length() > CLOSE) {
        /* Zoom in level with what the camera looks at, so a click just off a thin bone still works. */
        const deep = controls.target.clone().sub(ray.origin).dot(away) / ray.direction.dot(away);
        const at = ray.origin.clone().addScaledVector(ray.direction, deep);
        this.v.tween(at, at.clone().add(away.setLength(ZOOM)));
        return;
      }
      const known = this.layer === "organs" ? organOf : boneOf;
      const hits = all.map((h) => ({ point: h.point, piece: toLeft(pieceOf(h.object)) })).filter((h) => known(h.piece));
      if (!hits.length) return;
      this.click = { at: hits[0].point.toArray(), facing: away.normalize().toArray() };
      this.onAnswer(JUDGE[this.find.kind](this.find.id, hits));
    }

    /** Show where it is. After a miss on a landmark, the spot clicked is marked too. */
    reveal(missed = false) {
      this.open = false;
      if (!this.v) return;
      const { kind, id } = this.find;
      if (this.organs) {
        const o = Atlas.ORGAN_LIST.find((x) => x.id === id);
        this.organs.paint({ item: o });
        this.v.frame(this.v.meshesNamed(this.v.groups.organs, new Set(o.parts)), "front", [], AROUND);
        this.v.render();
        return;
      }
      const right = this.click && this.click.at[0] < 0, side = right ? "R" : "L";
      if (kind === "bone") { this.v.focusAnatomy({ pieces: Atlas.BONE3D[id], both: true, side, view: BACK_BONES.test(id) ? "back" : "front" }); return; }
      const p = Atlas.LM3D[id].p, path = (SHAPES[id] && SHAPES[id].path) || [];
      const spots = [{ p, label: Atlas.LANDMARKS[id].n }, ...path.map((q) => ({ p: [...q, 0, 0, 0], label: "" }))];
      if (missed && this.click) {
        /* focusAnatomy mirrors every spot for the right side, so the click is given mirrored. */
        const flip = ([x, y, z]) => [right ? -x : x, y, z];
        spots.push({ p: [...flip(this.click.at), ...flip(this.click.facing)], label: "Your click" });
      }
      this.v.focusAnatomy({ spots, side, view: p[5] < -0.15 ? "back" : "front" });
    }

    turn(side) {
      if (!this.v) return;
      if (this.organs) this.organs.turn(side === "reset" ? "front" : side);
      else this.v.view(side === "reset" ? "front" : side);
    }
  };
})();
