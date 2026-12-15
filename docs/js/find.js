/*
 * The Quizzes' questions on the 3D body. Atlas.FIND holds what they ask about, by kind: muscles,
 * palpable landmarks, bones and organs. Find it names one and you click where it is (any click from
 * afar zooms in there first, so it takes two); Name it lights one and you pick its name.
 * Atlas.FindBody is the body they are asked on; study.js builds the questions and keeps the score.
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
  /* At least this much of the body (metres) shows around a lit muscle or organ; less for a small muscle. */
  const AROUND = 0.45, AROUND_SMALL = 0.25;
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

  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const open = (hash) => `<div><a class="chip" href="#${hash}">Open it in Anatomy</a></div>`;
  const boneParts = (b) => Atlas.BONE3D[b.name];

  /* The body figures can't show these muscles clearly, so they are asked only in words. */
  const muscle = (id) => Atlas.MUSCLES.find((m) => m.id === id);
  const MUSCLES = Atlas.MUSCLES.filter((m) => m.o && m.i && m.a && !Atlas.MUSCLES_UNSEEN.has(m.id));
  const viewOf = (id) => Atlas.MUSCLE_VIEWS[id] || {};

  /*
   * What each kind of question can ask about. Each item has its name (n), whether it is on the exam,
   * how a Find it question is answered (how), and more(), its card after an answer. near(item, other)
   * says how close another item is, smallest first, so wrong names come from its neighbourhood; null
   * leaves out one that would also be right.
   */
  Atlas.FIND = {
    muscle: {
      ask: "Which muscle is this?", how: "Click the muscle, on either side.",
      items: MUSCLES.map((m) => ({ id: m.id, n: m.n, exam: Boolean(m.exam) })),
      near: (a, b) => (muscle(a.id).region === muscle(b.id).region ? 0 : 1),
    },
    bone: {
      ask: "Which bone is this?", how: "Click it on the skeleton.",
      items: BONES.filter((b) => !INNER.has(b.name)).map((b) => ({ id: b.name, n: b.name, exam: !Atlas.BONES_OFF_EXAM.has(b.name), plate: b.plate, parts: boneParts(b),
        more: () => `<div class="d-section"><h4>${esc(b.name)}</h4><p style="margin:0">${esc(b.notes)}</p><div class="src">Netter plate ${esc(b.plate)}</div>${open("bone-" + encodeURIComponent(b.name))}</div>` })),
      near: (a, b) => (b.parts.some((p) => a.parts.includes(p)) ? null : a.plate === b.plate ? 0 : 1),
    },
    landmark: {
      ask: "Which landmark is this?", how: "Click the spot on the skeleton, on either side.",
      items: LANDMARKS.map((id) => ({ id, n: Atlas.LANDMARKS[id].n, exam: true,
        more: () => `<div class="d-section"><h4>${esc(Atlas.LANDMARKS[id].n)}</h4>${Atlas.deckCard("lm:" + id)}<div class="src">Handbook 4.64</div>${open("lm-" + id)}</div>` })),
      near: (a, b) => { const d = distance(b.id, Atlas.LM3D[a.id].p); return d < near(b.id) ? null : d; },
    },
    organ: {
      ask: "Which organ is this?", how: "Click where it sits, even if another organ covers it.",
      items: Atlas.ORGAN_LIST.map((o) => ({ id: o.id, n: o.n, exam: true, sys: o.sys,
        more: () => `<div class="d-section"><h4>${esc(o.n)}</h4><p style="margin:0">${esc(o.where)}</p><div class="src">${esc(o.ref)}</div>${open("organ-" + o.id)}</div>` })),
      near: (a, b) => (a.sys === b.sys ? 0 : 1),
    },
  };
  /** Three wrong names for a Name it question, from the items in pool nearest the one asked. */
  Atlas.findOthers = (kind, item, pool) => {
    const K = Atlas.FIND[kind];
    const all = shuffle(pool.filter((x) => x.id !== item.id)).map((x) => ({ x, d: K.near(item, x) })).filter((o) => o.d !== null).sort((a, b) => a.d - b.d);
    return shuffle(all.slice(0, kind === "landmark" ? 5 : 3).map((o) => o.x)).slice(0, 3);
  };

  const TAKEN_OFF = ["", "The surface muscles are", "The two outer layers of muscle are", "The three outer layers of muscle are"];
  /** What the figure took off so a muscle can be seen and clicked, or "". */
  Atlas.muscleCaption = (id) => {
    const layer = TAKEN_OFF[Atlas.MUSCLE_LAYERS[id]], { off } = viewOf(id);
    if (!layer && !off) return "";
    const what = !layer ? `${off[0].toUpperCase()}${off.slice(1)} are` : off ? `${layer.replace(/ are$/, "")}, and ${off}, are` : layer;
    return `${what} taken off so you can see this layer.`;
  };

  /* Each kind's judgment of a click: hits are the model pieces under it, nearest first. */
  const JUDGE = {
    muscle(id, hits, v) {
      const piece = hits[0].piece;
      if (v.map[id].parts.includes(piece)) return { ok: true, t: "That's it." };
      const other = muscle(v.partToMuscle[piece]);
      return { ok: false, t: `That is the ${other.n}.`, wrong: other };
    },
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

  const SIDES = { front: [0, 0, 1], back: [0, 0, -1], left: [1, 0, 0] };
  const LAYERS = { muscle: ["bones", "muscles", "attach"], bone: ["bones"], landmark: ["bones"], organ: ["bones", "organs"] };
  const TARGETS = { muscle: ["muscles", "bones"], bone: ["bones"], landmark: ["bones"], organ: ["organs"] };

  /**
   * The 3D body the questions are asked on. onAnswer({ ok, t, wrong }) is called with each Find it
   * answer, and onFail() when the body can't be drawn.
   */
  Atlas.FindBody = class {
    constructor(host, onAnswer, onFail) {
      Object.assign(this, { host, onAnswer, onFail });
      this.find = null; // the question on show: { kind, id }
      /*
       * find: a blank body that takes the click; blank: one that doesn't, for a question in words;
       * name: the structure lit, without its name; shown: the answer.
       */
      this.stage = "blank";
      this.layer = null; // the kind's layers the viewer was built with
      this.v = null;
    }

    /** Put a question on the body, at one of the stages above. */
    async ask(find, stage) {
      Object.assign(this, { find, stage, click: null, missed: false });
      const layer = LAYERS[find.kind].join();
      if (layer !== this.layer) await this.build(layer); // it draws what is asked by the time it has loaded
      else this.draw();
    }

    async build(layer) {
      this.layer = layer;
      if (this.v) this.v.dispose();
      this.v = this.organs = null;
      const { kind } = this.find;
      const v = await Atlas.load3D(this.host, { quiet: true, only3d: true, layers: LAYERS[kind], targets: TARGETS[kind], onAim: (hits, ray) => this.aim(hits, ray) });
      if (!v || !(await v.loaded)) { if (this.layer === layer) this.onFail(); return; }
      if (this.layer !== layer) { v.dispose(); return; }
      this.v = v;
      if (kind === "organ") this.organs = Atlas.organBody(v);
      this.draw();
    }

    /** Draw the question as its stage shows it. */
    draw() {
      if (!this.v) return;
      const lit = this.stage === "name" || this.stage === "shown";
      if (this.find.kind === "muscle") this.drawMuscle(lit);
      else if (this.organs) this.drawOrgan(lit);
      else if (lit) this.drawBone();
      else { this.v.focusAnatomy(); this.v.view("front"); }
    }

    /** Whether the answer is shown from the client's right, where the click landed. */
    get right() { return Boolean(this.click && this.click.at[0] < 0); }

    /*
     * A muscle is asked and answered with the body peeled to its own layer (data/anatomy-views.js). One
     * the figure can't show that way is answered through the rest of the muscles, faded.
     */
    async drawMuscle(lit) {
      const { v, right } = this, { id } = this.find, m = muscle(id), seen = !Atlas.MUSCLES_UNSEEN.has(id), peeled = seen && this.stage !== "blank";
      const { v: side = m.v || "front", hide = [], also = [], ribs = false } = peeled ? viewOf(id) : {};
      v.hiddenParts = new Set([...hide.flatMap((x) => v.map[x].parts), ...also.flatMap((n) => [n, `${n}.l`, `${n}.r`])]);
      v.setPeel(peeled ? Atlas.MUSCLE_LAYERS[id] : 0);
      v.setFade(lit && !seen);
      if (lit && !seen) { v.focusMuscle(id, { side: m.v, turn: true }); return; }
      const [x, y, z] = SIDES[side] || side, dir = [right ? -x : x, y, z];
      const asked = this.find;
      await v.focusMuscle(lit ? id : null, { attach: this.stage === "shown", reveal: false, frame: false });
      if (this.find !== asked || this.v !== v) return;
      v.liftRibs(ribs);
      const far = right ? /\.l$/ : /\.r$/;
      if (lit && v.map[id]) v.frame(v.meshesNamed(v.groups.muscles, new Set(v.map[id].parts.filter((n) => !far.test(n)))), dir, [], viewOf(id).near ? AROUND_SMALL : AROUND);
      else v.view(this.stage === "blank" ? "front" : dir);
      v.render();
    }

    drawOrgan(lit) {
      const o = lit ? Atlas.ORGAN_LIST.find((x) => x.id === this.find.id) : null;
      this.organs.paint({ item: o });
      if (o) this.v.frame(this.v.meshesNamed(this.v.groups.organs, new Set(o.parts)), "front", [], AROUND);
      else this.organs.turn("front");
      this.v.render();
    }

    /* After a miss on a landmark, the spot clicked is marked too. */
    drawBone() {
      const { right } = this, { kind, id } = this.find, side = right ? "R" : "L";
      if (kind === "bone") { this.v.focusAnatomy({ pieces: Atlas.BONE3D[id], both: true, side, view: BACK_BONES.test(id) ? "back" : "front" }); return; }
      const p = Atlas.LM3D[id].p, path = (SHAPES[id] && SHAPES[id].path) || [];
      const spots = [{ p, label: this.stage === "shown" ? Atlas.LANDMARKS[id].n : "" }, ...path.map((q) => ({ p: [...q, 0, 0, 0], label: "" }))];
      if (this.missed && this.click) {
        /* focusAnatomy mirrors every spot for the right side, so the click is given mirrored. */
        const flip = ([x, y, z]) => [right ? -x : x, y, z];
        spots.push({ p: [...flip(this.click.at), ...flip(this.click.facing)], label: "Your click" });
      }
      this.v.focusAnatomy({ spots, side, view: p[5] < -0.15 ? "back" : "front" });
    }

    aim(all, ray) {
      if (this.stage !== "find") return;
      const { camera, controls } = this.v, away = camera.position.clone().sub(controls.target);
      if (away.length() > CLOSE) {
        /* Zoom in level with what the camera looks at, so a click just off a thin bone still works. */
        const deep = controls.target.clone().sub(ray.origin).dot(away) / ray.direction.dot(away);
        const at = ray.origin.clone().addScaledVector(ray.direction, deep);
        this.v.tween(at, at.clone().add(away.setLength(this.find.kind === "muscle" && viewOf(this.find.id).near || ZOOM)));
        return;
      }
      const { kind, id } = this.find;
      const known = { muscle: (p) => this.v.partToMuscle[p], organ: organOf }[kind] || boneOf;
      let hits = all.map((h) => ({ point: h.point, piece: toLeft(pieceOf(h.object)) }));
      /* A bone or a tendon sheet in front of a muscle takes the click, and is no answer. */
      if (kind === "muscle") hits = hits.slice(0, 1);
      hits = hits.filter((h) => known(h.piece));
      if (!hits.length) return;
      this.click = { at: hits[0].point.toArray(), facing: away.normalize().toArray() };
      this.onAnswer(JUDGE[kind](id, hits, this.v));
    }

    /** Show the answer; missed: after a wrong click. */
    reveal(missed = false) {
      Object.assign(this, { stage: "shown", missed });
      this.draw();
    }

    /** Turn to a side of the body, or back to how the question was first seen ("reset"). */
    turn(side) {
      if (!this.v) return;
      if (side === "reset") this.draw();
      else if (this.organs) this.organs.turn(side);
      else this.v.view(side);
    }
  };
})();
