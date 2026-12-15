/*
 * Anatomy view: bones and muscles from Netter's Anatomy Coloring Book, the course's
 * anatomy text (Handbook 4.54), tied to the channels, points and kata.
 * Panels: a muscle explorer, bones and joints with their landmarks, the organs, and the knee (parts3d.js), each showing the
 * body in 3D (docs/js/viewer3d.js, loaded on demand). The muscle quiz is a Quizzes mode (study.js).
 * Muscle and bone cards carry the book's plate summaries and clinical notes.
 * The site-wide Exam | Everything switch (Atlas.examOnly) scopes the muscles and bones
 * to what the anatomy study guide covers (Handbook 4.54); Exam is the default.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => Atlas.esc(s);
  const CX = 150, NEAR = 13;
  const REGIONS = [
    ["Head and neck", ["face", "eye", "jaw", "tongue", "pharynx", "larynx", "neck"]],
    ["Back", ["back"]], ["Chest and abdomen", ["thorax", "abdomen", "pelvis", "perineum"]],
    ["Shoulder and arm", ["shoulder", "arm"]], ["Forearm and hand", ["forearm", "hand"]],
    ["Hip and thigh", ["hip", "thigh"]], ["Leg and foot", ["leg", "foot"]],
  ];
  const BONE_REGIONS = [
    ["Skull", ["head"]], ["Spine", ["spine"]], ["Thorax", ["thorax"]], ["Shoulder and arm", ["shoulder", "arm"]],
    ["Forearm and hand", ["forearm", "hand"]], ["Pelvis and thigh", ["pelvis", "thigh"]], ["Leg and foot", ["leg", "foot"]],
  ];
  /* Action words linked to the Body Terms movement cards. */
  const MOVES = [
    [/dorsiflex|plantar ?flex/i, "dorsi", "Dorsiflexion · plantarflexion"], [/pronat|supinat/i, "pro", "Pronation · supination"],
    [/invert|evert|inversion|eversion/i, "inv", "Inversion · eversion"], [/abduct|adduct/i, "abd", "Abduction · adduction"],
    [/rotat/i, "rot", "Rotation"], [/elevat|depress/i, "elev", "Elevation · depression"],
    [/protract|retract/i, "prot", "Protraction · retraction"], [/lateral(ly)? flex|bends? .*side/i, "lat", "Lateral flexion"],
    [/flex|extend|extension/i, "flex", "Flexion · extension"],
  ];
  const byId = Object.fromEntries(Atlas.MUSCLES.map((m) => [m.id, m]));
  const groupById = Object.fromEntries(Atlas.MUSCLE_GROUPS.map((g) => [g.id, g]));
  /* The group a muscle belongs to, for labeling it in the list. */
  const groupOf = Object.fromEntries(Atlas.MUSCLE_GROUPS.flatMap((g) => g.members.map((id) => [id, g])));
  const regionById = Object.fromEntries(Atlas.MUSCLE_REGIONS.map((r) => [r.id, r]));
  const regionMembers = (r) => r.areas.flatMap(Atlas.areaMuscles);
  /* The region tours a muscle belongs to, for the way back from its card. */
  const regionsOf = {};
  for (const r of Atlas.MUSCLE_REGIONS) for (const id of regionMembers(r)) (regionsOf[id] ??= []).push(r);
  const GEN_ANAT = `<span class="tag-outside">general anatomy</span>`;
  /* Peel slider stops, outermost first (Atlas.MUSCLE_LAYERS). */
  const PEEL = ["Surface", "Second layer", "Third layer", "Deepest"];
  const PLATE = Object.fromEntries(Atlas.PLATES.map((p) => [p.id, p]));
  /*
   * Overview plates no single muscle or bone is drawn on, shown on the cards they explain:
   * the vertebral column and the inside of the skull, the inguinal region, pronation and supination.
   */
  const SPINE = ["Atlas (C1)", "Axis (C2)", "Cervical vertebrae (C3–C7)", "Thoracic vertebrae (T1–T12)", "Lumbar vertebrae (L1–L5)", "Sacrum", "Coccyx"];
  const RELATED_PLATES = {
    ...Object.fromEntries(SPINE.map((b) => [b, ["2-5"]])),
    ...Object.fromEntries(Atlas.BONES.filter((b) => b.region === "head").map((b) => [b.name, ["2-3"]])),
    ...Object.fromEntries(["external-abdominal-oblique", "internal-abdominal-oblique", "transversus-abdominis"].map((id) => [id, ["3-13"]])),
    ...Object.fromEntries(["pronator-teres", "pronator-quadratus", "supinator", "biceps-brachii"].map((id) => [id, ["3-20"]])),
  };
  /** The book's summary of each plate, folded away (the first can start open), and its clinical notes. */
  function fromPlates(ids, head = true, openFirst = false) {
    const ps = [...new Set(ids)].map((id) => PLATE[id]).filter(Boolean);
    return ps.length ? `<div class="d-section">${head ? '<h4 class="card-h">From the book</h4>' : ""}${ps.map((p, i) => `
      <details class="plate-more"${openFirst && !i ? " open" : ""}><summary>Plate ${esc(p.id)}: ${esc(p.t)}${p.clin && p.clin.length ? ` <span class="fold-sum">${p.clin.length} clinical note${p.clin.length > 1 ? "s" : ""}</span>` : ""}</summary><p>${esc(p.d)}</p>
      ${(p.clin || []).map((c) => `<div class="note-box"><b>${esc(c.t)}.</b> ${esc(c.d)}</div>`).join("")}</details>`).join("")}</div>` : "";
  }
  const S = { panel: "muscles", muscle: null, group: null, region: null, move: null, rmus: null, tstep: 0, no3d: false, redraw: null, rail: null, boneTab: "spots" };
  /* A region tour runs as steps; "See it all" shows every step on one card, and is remembered. */
  const TOUR = ["The region", "Movements", "Layers by area", "Course and cautions"];
  const tourAll = () => Atlas.store.get("tourAll", false);
  let viewer = null, viewerRequest = 0;
  /* The panel re-renders on a deep link or a scope change; only the newest request may keep its viewer. */
  async function makeViewer(host, opts) {
    const request = ++viewerRequest;
    dropViewer();
    const v = await Atlas.load3D(host, { ...opts, only3d: true });
    /* Checked first: a load whose panel was replaced also comes back empty, which says nothing about WebGL. */
    if (request !== viewerRequest) { if (v) v.dispose(); return null; }
    if (!v) { noViewer(); return null; }
    viewer = v;
    Atlas.viewer3d = v;
    v.loaded.then((ok) => { if (!ok && v === viewer) noViewer(); });
    return v;
  }
  /* Without WebGL the panel redraws its card with the muscle's picture in place of the body. */
  function noViewer() {
    if (S.no3d) return;
    S.no3d = true;
    if (S.redraw) S.redraw();
  }
  /* Browsers allow only a few WebGL contexts, so a panel's viewer goes when the panel does. */
  function dropViewer() {
    if (viewer) { viewer.dispose(); viewer = Atlas.viewer3d = null; }
  }
  /* On a narrow screen the card sits under the body: bring the body back into view when a pick changes it. */
  function revealFigure() {
    const fig = $("#anat-body .anat-figcol");
    if (fig.getBoundingClientRect().bottom < 120) fig.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  /* Runs fn once v has loaded, unless a panel change dropped v (and its panel) while the model loaded. */
  function whenLoaded(v, fn) {
    if (v) v.loaded.then((ok) => { if (ok && v === viewer) fn(v); });
  }

  const CREDIT = `3D model: <a href="https://github.com/Z-Anatomy/Models-of-human-anatomy">Z-Anatomy</a> (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), built on <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/">BodyParts3D</a>, © The Database Center for Life Science (CC BY 4.0). Skin: <a href="https://github.com/Elwyn921/Acu361">Acu361</a> (CC BY-SA 4.0). Simplified for the web; see <a href="models/README.md">models/README.md</a>.`;
  /* The skin starts off here, and see-through when turned on, since these panels are about what lies under it. */
  const SKIN = Atlas.skinRows(false, 40, 'data-layer="skin"', 'data-opt="skin"');
  const layerRow = (name, layer, on) => Atlas.switchRow({ name, swatch: Atlas.LAYER_SWATCH[layer], on, attrs: `data-layer="${layer}"` });
  const optRow = (name, opt) => Atlas.switchRow({ name, on: false, attrs: `data-opt="${opt}"` });
  const TURN = `<div class="seg" role="group" aria-label="Turn the body"><button data-side="front">Front</button><button data-side="back">Back</button></div>`;
  /*
   * The 3D toolbar and viewer host, for every panel that shows the body.
   * layers: switch rows for a panel that floats over the body and folds away, remembered for every panel.
   */
  function figColumn(id, tools, layers = "") {
    const open = Atlas.store.get("fold:anat-layers", true);
    return `<div class="anat-figcol" id="${id}-col">
      <div class="v3d-bar">
        <div class="v3d-tools" id="${id}-tools">${TURN}${tools}</div>
      </div>
      <div class="v3d-stage">
        <div class="v3d-host" id="${id}-3d"></div>
        ${layers ? `<details class="layer-float" data-fold="anat-layers"${open ? " open" : ""}><summary>Layers</summary>${layers}</details>` : ""}
      </div>
      <p class="v3d-credit">${CREDIT}</p>
    </div>`;
  }
  /**
   * Wire a figure column and build its viewer with start3d. Its controls turn the body,
   * toggle layers (data-layer) and set viewer options (data-opt).
   */
  function bindFigures(id, start3d, turn = (side) => viewer.view(side)) {
    const col = $(`#${id}-col`);
    col.addEventListener("click", (e) => { const b = e.target.closest("[data-side]"); if (b && viewer) turn(b.dataset.side); });
    col.addEventListener("change", (e) => {
      if (!viewer) return;
      const t = e.target;
      if (t.dataset.layer === "skin") {
        const op = col.querySelector("[data-opt='skin']");
        op.disabled = !t.checked;
        viewer.setSkinOpacity(Number(op.value) / 100);
      }
      if (t.dataset.layer) viewer.setLayer(t.dataset.layer, t.checked);
      else if (t.dataset.opt === "fade") viewer.setFade(t.checked);
      else if (t.dataset.opt === "clickhide") viewer.setClickHides(t.checked);
    });
    col.addEventListener("input", (e) => {
      const t = e.target;
      if (t.dataset.opt !== "skin") return;
      t.nextElementSibling.textContent = `${t.value}%`;
      if (viewer) viewer.setSkinOpacity(Number(t.value) / 100);
    });
    start3d();
  }

  /* ---------- Geometry: lines of pull and what lies under them ---------- */
  const at = (id) => { const [dx, y] = Atlas.LANDMARKS[id].at; return [CX - dx, y]; };
  function segDist([px, py], [ax, ay], [bx, by]) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0;
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  }
  /* Every origin-to-insertion segment, so a fan-shaped muscle covers its whole spread. */
  const segments = (m) => m.ol.flatMap((o) => m.il.map((i) => [at(o), at(i)]));

  const nearCache = {};
  /* Points on the surface over a muscle's line of pull, in the view it is drawn on. */
  function pointsOver(m) {
    if (!m.v) return [];
    if (nearCache[m.id]) return nearCache[m.id];
    const segs = segments(m);
    const out = Object.values(Atlas.POINTS).filter((p) =>
      Atlas.positions(p, m.v).some((xy) => segs.some(([a, b]) => segDist(xy, a, b) <= NEAR))).map((p) => p.id);
    return (nearCache[m.id] = out);
  }
  /* Muscles whose line of pull passes under a point; used by the Atlas detail panel. */
  Atlas.musclesUnder = (pid) => Atlas.MUSCLES.filter((m) => pointsOver(m).includes(pid));
  /* The same muscles, closest line of pull first; the Atlas card names the nearest few. */
  Atlas.musclesNear = (pid) => {
    const p = Atlas.POINTS[pid];
    const dist = (m) => Math.min(...Atlas.positions(p, m.v).flatMap((xy) => segments(m).map(([a, b]) => segDist(xy, a, b))));
    return Atlas.musclesUnder(pid).map((m) => ({ m, d: dist(m) })).sort((a, b) => a.d - b.d).map((x) => x.m);
  };
  const kataFor = (pts) => Atlas.KATA.filter((s, i) => s.pts.some((p) => pts.includes(p)) && Atlas.KATA.findIndex((x) => x.n === s.n) === i);
  const movesFor = (m) => { const seen = new Set(); return MOVES.filter(([re, id]) => re.test(m.a || "") && !seen.has(id) && seen.add(id)); };

  const inPool = (m) => !Atlas.examOnly() || m.exam;
  const examTag = (m) => m.exam ? `<span class="exam-tag" title="On the Chuden exam list, Handbook 4.55-4.61">Exam${typeof m.exam === "string" ? ` · ${esc(m.exam)}` : ""}</span>` : "";
  const kataChip = (s) => `<button class="chip" data-kata="${Atlas.KATA.indexOf(s)}">Step ${esc(s.n)} · ${esc(s.t)}</button>`;

  Atlas.views.anatomy = function () {
    const root = $("#view-anatomy");
    root.innerHTML = `
      <p class="view-intro">Muscles, bones and organs from <i>Netter's Anatomy Coloring Book</i>, the course's anatomy text (Handbook 4.54), in our own words with the book's plate numbers. The exam covers the skull, spine and limbs, the palpable landmarks, the knee, and each listed muscle's origin, insertion and action, and the major organs (Handbook 4.54, muscle list 4.55-4.61). <b>Exam</b> shows just that; <b>Everything</b> adds the rest of the book's chapters 2 and 3.</p>
      <div class="anat-bar">
        <div class="seg" id="anat-panels" role="group" aria-label="Section">
          <button data-p="muscles" aria-pressed="true">Muscles</button><button data-p="bones" aria-pressed="false">Bones and joints</button><button data-p="organs" aria-pressed="false">Organs</button><button data-p="knee" aria-pressed="false">Knee</button>
        </div>
      </div>
      <div id="anat-body"></div>`;
    $("#anat-panels").addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (b) panel(b.dataset.p); });
    document.addEventListener("scopechange", () => panel(S.panel));
    panel("muscles");
  };

  /**
   * Open the Anatomy tab on one thing: a muscle id, {organ} or {knee} (a part's id, or "all"), or {bone}, {lm} (a landmark id) or
   * {joint}, which open in Bones and joints. Anything the exam leaves out switches the site to Everything.
   */
  Atlas.anatomyGo = (arg) => {
    if (arg.region) {
      if (!regionById[arg.region]) return;
      S.region = arg.region;
      S.group = null;
      S.move = arg.move || null;
      S.rmus = arg.muscle || null;
      S.tstep = tourStep(regionById[arg.region], S.move, S.rmus);
      if (S.panel === "muscles" && S.reselect && S.reselect(arg)) return;
      panel("muscles");
      return;
    }
    if (arg.group) {
      if (!groupById[arg.group]) return;
      S.group = arg.group;
      S.region = null;
      if (S.panel === "muscles" && S.reselect && S.reselect(arg)) return;
      panel("muscles");
      return;
    }
    if (arg.organ || arg.knee) {
      const p = arg.organ ? "organs" : "knee";
      if (S.panel === p) { S.reselect(arg); return; }
      S.pending = arg;
      panel(p);
      return;
    }
    if (typeof arg === "string") {
      if (!byId[arg]) return;
      S.muscle = arg;
      S.group = null;
      S.region = null;
      if (!byId[arg].exam) Atlas.setExam(false);
      /* Back and Forward within the open panel reselect without rebuilding it and its 3D body. */
      if (S.panel === "muscles" && S.reselect && S.reselect(arg)) return;
      panel("muscles");
      return;
    }
    const bone = arg.bone || (arg.lm ? Atlas.LANDMARKS[arg.lm].b : jointHome(arg.joint));
    /* The calcaneal spur is a palpable landmark on a bone the exam otherwise leaves out. */
    const palpable = arg.lm && Atlas.LANDMARKS[arg.lm].palp;
    if (!Atlas.boneOnExam(bone) && !palpable) Atlas.setExam(false);
    if (S.panel === "bones" && S.reselect && S.reselect({ ...arg, bone })) return;
    S.pending = { ...arg, bone };
    panel("bones");
  };

  function panel(p) {
    S.panel = p;
    S.reselect = null; // each panel sets its own
    $("#anat-panels").querySelectorAll("[data-p]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.p === p)));
    viewerRequest++;
    dropViewer();
    ({ muscles, bones, organs: () => parts("organ"), knee: () => parts("knee") })[p]();
  }
  /* The Organs and Knee panels (parts3d.js). Their cards stand on their own without the 3D body. */
  function parts(kind) {
    const go = S.pending;
    S.pending = S.redraw = null;
    const open = Atlas.partsPanel(kind, { body: $("#anat-body"), figColumn, bindFigures, makeViewer, whenLoaded, revealFigure }, go && go[kind]);
    S.reselect = (arg) => open(arg[kind]);
  }

  /* ---------- Muscles ---------- */
  function muscles() {
    const list = Atlas.MUSCLES.filter(inPool);
    if (!S.muscle || !list.some((m) => m.id === S.muscle)) S.muscle = (list.find((m) => m.v) || list[0]).id;
    $("#anat-body").innerHTML = `
      <div class="anat-grid">
        <div class="rail panel">
          <input class="search" id="mus-q" type="search" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Search muscles" aria-label="Search muscles">
          <p class="muted anat-count">${list.length} muscles${Atlas.examOnly() ? " on the exam list" : ""}</p>
          <div id="mus-items" class="anat-list"></div>
        </div>
        ${figColumn("mus", `
          <div class="v3d-peel" role="group" aria-label="Peel muscle layers">
            <label for="mus-peel">Peel</label>
            <button class="peel-step" type="button" data-peel="-1" aria-label="Put back one layer" disabled>‹</button>
            <input type="range" id="mus-peel" min="0" max="3" step="1" value="0" aria-valuetext="${PEEL[0]}">
            <button class="peel-step" type="button" data-peel="1" aria-label="Peel off one more layer">›</button>
            <output id="mus-peel-out" for="mus-peel">${PEEL[0]}</output>
          </div>
          <button class="chip" id="mus-showall" type="button" hidden>Show all</button>`, `
          <h3>Body</h3><div class="sw-list">${layerRow("Bones", "bones", true)}${layerRow("Ligaments", "joints", false)}${layerRow("Organs", "organs", false)}${SKIN}</div>
          <h3>Overlays</h3><div class="sw-list">${optRow("Hide on click", "clickhide")}${optRow("Fade others", "fade")}</div>`)}
        <div class="panel anat-card" id="mus-card"></div>
      </div>`;
    const onPick = (id) => (list.some((m) => m.id === id) ? userPick(id) : Atlas.go("anatomy", id));
    /* The Show all button counts the muscles hidden by click. */
    const onHidden = (n) => {
      $("#mus-showall").hidden = !n;
      $("#mus-showall").textContent = `Show all (${n} hidden)`;
    };
    const peelTo = (v, level) => {
      v.setPeel(level);
      $("#mus-peel").value = level;
      $("#mus-peel-out").textContent = PEEL[level];
      $("#mus-peel").setAttribute("aria-valuetext", PEEL[level]);
      $("#mus-tools [data-peel='-1']").disabled = level === 0;
      $("#mus-tools [data-peel='1']").disabled = level === PEEL.length - 1;
    };
    /* A muscle opens peeled to its own layer, and a group to its shallowest muscle's: a deep group isn't hidden, a surface one isn't skinned. */
    S.peelTo = (level) => { if (viewer) peelTo(viewer, level); };
    /* A new viewer picks up the toolbar as it stands. */
    const start3d = () => makeViewer($("#mus-3d"), { onPick, onHidden })
      .then((v) => whenLoaded(v, () => {
        v.setFade($("#mus-col [data-opt='fade']").checked);
        v.setClickHides($("#mus-col [data-opt='clickhide']").checked);
        peelTo(v, Number($("#mus-peel").value));
        showCurrent();
      }));
    const showCurrent = () => (S.region ? showRegion(regionById[S.region])
      : S.group ? showGroup(groupById[S.group]) : showMuscle(byId[S.muscle]));
    S.redraw = showCurrent;
    bindFigures("mus", start3d);
    $("#mus-peel").addEventListener("input", (e) => { if (viewer) peelTo(viewer, Number(e.target.value)); });
    /* The arrows step one layer at a time, for anyone who doesn't spot the slider. */
    $("#mus-tools").addEventListener("click", (e) => {
      const b = e.target.closest("[data-peel]");
      if (b && viewer) peelTo(viewer, Math.max(0, Math.min(PEEL.length - 1, Number($("#mus-peel").value) + Number(b.dataset.peel))));
    });
    $("#mus-showall").addEventListener("click", () => { if (viewer) viewer.showAll(); });
    /*
     * Muscle groups come first, each one a pick that shows all its muscles at once. The filter
     * matches a group by its name or other names (the worksheet's "thigh adductors"), and a
     * muscle by its name, the book's group or the group it belongs to; a muscle found through a
     * group names that group under it.
     */
    const renderList = (q = "") => {
      const ql = q.trim().toLowerCase();
      const hit = (t) => Boolean(t) && t.toLowerCase().includes(ql);
      const groupHit = (g) => !ql || hit(g.n) || g.aka.some(hit);
      const viaGroup = (m) => {
        if (!ql || hit(m.n)) return null;
        if (groupOf[m.id] && groupHit(groupOf[m.id])) return groupOf[m.id].n;
        return hit(m.group) ? m.group : null;
      };
      const shown = list.filter((m) => !ql || hit(m.n) || viaGroup(m));
      const groups = Atlas.MUSCLE_GROUPS.filter((g) => groupHit(g) && g.members.some((id) => list.some((m) => m.id === id)));
      const pressed = (on) => `aria-pressed="${on}"`;
      const regions = Atlas.MUSCLE_REGIONS.filter((r) => !ql || hit(r.n) || r.aka.some(hit));
      const regionRows = regions.length ? `<h4>Body regions</h4>${regions.map((r) => `<button data-rid="${r.id}" ${pressed(r.id === S.region)}>${esc(r.n)}<small class="anat-sub">${regionMembers(r).length} muscles · movements</small></button>`).join("")}` : "";
      const groupRows = regionRows + (groups.length ? `<h4>Muscle groups</h4>${groups.map((g) => `<button data-gid="${g.id}" ${pressed(g.id === S.group)}>${esc(g.n)}<small class="anat-sub">${g.members.length} muscles</small></button>`).join("")}` : "");
      $("#mus-items").innerHTML = groupRows + (REGIONS.map(([label, regs]) => {
        const ms = shown.filter((m) => regs.includes(m.region));
        return ms.length ? `<h4>${label}</h4>${ms.map((m) => {
          const via = viaGroup(m);
          return `<button data-mid="${m.id}" ${pressed(!S.group && m.id === S.muscle)}>${esc(m.n)}${m.v ? "" : ' <span class="muted">·</span>'}${via ? `<small class="anat-sub">${esc(via)}</small>` : ""}</button>`;
        }).join("")}` : "";
      }).join("") || (groupRows ? "" : `<p class="muted">No muscles match "${esc(q)}".</p>`));
      $("#anat-body .anat-count").textContent = `${shown.length === list.length ? "" : `${shown.length} of `}${list.length} muscles${Atlas.examOnly() ? " on the exam list" : ""}`;
    };
    const press = () => $("#mus-items").querySelectorAll("[data-mid], [data-gid], [data-rid]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.rid ? b.dataset.rid === S.region
        : b.dataset.gid ? b.dataset.gid === S.group : !S.group && !S.region && b.dataset.mid === S.muscle)));
    const pick = (id) => {
      S.muscle = id;
      S.group = null;
      S.region = null;
      press();
      showMuscle(byId[id]);
    };
    const pickGroup = (id) => {
      S.group = id;
      S.region = null;
      press();
      showGroup(groupById[id]);
    };
    /* A muscle or group you pick is a step for the Back button; Back reselects it through S.reselect. */
    const userPick = (id) => { pick(id); Atlas.setHash("m-" + id); };
    /* A region opens on all its muscles; a movement button in its card lights the muscles that make it. */
    /* A movement (the tour's second step) can come with it, from a review card's link. */
    const pickRegion = (id, move = null, muscle = null) => {
      S.region = id;
      S.group = null;
      S.move = move;
      S.rmus = muscle;
      S.tstep = tourStep(regionById[id], move, muscle);
      press();
      showRegion(regionById[id]);
    };
    $("#mus-card").addEventListener("click", (e) => {
      if (!S.region) return;
      const ts = e.target.closest("[data-tstep]"), ta = e.target.closest("[data-tall]");
      if (ts || ta) {
        if (ts) S.tstep = Number(ts.dataset.tstep);
        else Atlas.store.set("tourAll", !tourAll());
        showRegion(regionById[S.region]);
        const card = $("#mus-card");
        if (card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: "start" });
        return;
      }
      /* A muscle picked inside the region card is shown in place; the region stays open. */
      const m = e.target.closest("[data-rmus]");
      if (m) {
        S.rmus = m.dataset.rmus === S.rmus ? null : m.dataset.rmus || null;
        Atlas.setHash(Atlas.hashFor("anatomy", { region: S.region, move: S.move, muscle: S.rmus }));
        showRegion(regionById[S.region]);
        return;
      }
      const b = e.target.closest("[data-rmove]");
      if (!b) return;
      S.move = b.dataset.rmove === S.move ? null : b.dataset.rmove || null;
      Atlas.setHash(Atlas.hashFor("anatomy", { region: S.region, move: S.move }));
      S.rmus = null;
      showRegion(regionById[S.region]);
      revealFigure();
    });
    S.reselect = (arg) => {
      if (arg.region) { pickRegion(arg.region, arg.move || null, arg.muscle || null); return true; }
      if (arg.group) { pickGroup(arg.group); return true; }
      return list.some((m) => m.id === arg) && (pick(arg), true);
    };
    renderList();
    $("#mus-q").addEventListener("input", (e) => renderList(e.target.value));
    $("#mus-items").addEventListener("click", (e) => {
      const g = e.target.closest("[data-gid]");
      if (g) { pickGroup(g.dataset.gid); Atlas.setHash("g-" + g.dataset.gid); return; }
      const r = e.target.closest("[data-rid]");
      if (r) { pickRegion(r.dataset.rid); Atlas.setHash("r-" + r.dataset.rid); return; }
      const b = e.target.closest("[data-mid]");
      if (b) userPick(b.dataset.mid);
    });
    if (S.region) pickRegion(S.region, S.move, S.rmus); else if (S.group) pickGroup(S.group); else pick(S.muscle);
  }

  /* The points and channels over muscles' lines of pull, which the card links to. */
  function overBody(ms) {
    const pts = [...new Set(ms.flatMap(pointsOver))];
    const chs = [...new Set(pts.map((id) => Atlas.POINTS[id].ch).filter(Boolean))];
    return { pts, chs };
  }

  /**
   * A muscle's facts from the book, shared by the Anatomy card and the Connections card.
   * pic: show the muscle's picture from the 3D model (the Anatomy page leaves it off beside its own 3D view).
   * keys: the color each end has on the 3D body beside the card, { o, i }, as swatch html. extra: more folds, html.
   */
  Atlas.muscleFacts = function (m, { pic = true, keys = {}, extra = "" } = {}) {
    const g = Atlas.MUSCLE_GUIDE[m.id], rs = regionsOf[m.id] || [];
    const gen = g && !Atlas.examOnly();
    const plates = fromPlates([m.plate, ...(RELATED_PLATES[m.id] || [])], false);
    const img = pic && Atlas.MUSCLE_THUMBS.has(m.id)
      ? `<button class="pic-btn" type="button" data-muscle="${m.id}" title="Open it on the 3D body"><img src="models/thumbs/${m.id}.webp" alt="${esc(m.n)} highlighted on the 3D body" width="132" height="132" loading="lazy"></button>` : "";
    const rows = [["Action", m.a, true], [`${keys.o || ""}Origin`, m.o], [`${keys.i || ""}Insertion`, m.i], ["Exam chart", m.chart], ["Note", m.note]]
      .filter(([, v]) => v).map(([k, v, lead]) => [k, esc(v), "", lead]);
    const part = m.group || m.region;
    return `<div class="card-top"><h3 class="lens-muscle">${esc(m.n)}</h3>${examTag(m)}</div>
      <p class="card-sub">${esc(part[0].toUpperCase() + part.slice(1))} · Netter plate ${esc(m.plate)}</p>
      ${gen || img ? `<div class="glance"><div class="glance-in${img ? "" : " no-pic"}">${gen ? `<p class="guide-does">${esc(g.does)} ${GEN_ANAT}</p>` : "<span></span>"}${img ? `<div class="glance-pic">${img}</div>` : ""}</div></div>` : ""}
      ${rows.length ? Atlas.glance(rows) : ""}
      ${!m.o && !m.i ? `<p class="muted" style="margin:0">The book names this muscle without giving its attachments.</p>` : ""}
      ${g && g.course.length ? `<h4 class="card-h">In the course</h4><ul class="card-list">${g.course.map((c) => `<li>${Atlas.linkText(c.t, "m-" + m.id)} <span class="src">${esc(c.ref)}</span></li>`).join("")}</ul>` : ""}
      <div class="folds">
        ${extra}
        ${gen ? Atlas.fold("m-find", `How to find it ${GEN_ANAT}`, `<p>${esc(g.find)}</p>`) : ""}
        ${gen ? Atlas.fold("m-tight", `When it's tight or weak ${GEN_ANAT}`, `<p>${esc(g.tight)}</p>`) : ""}
        ${m.nerve || rs.length ? Atlas.fold("m-nerve", `Nerve and region tours <span class="fold-sum">${esc(m.nerve || "")}</span>`,
          `${m.nerve ? `<p>${esc(m.nerve)}</p>` : ""}${Atlas.linkRows([["Region tours", rs.map((r) => `<button class="chip" data-region="${r.id}">${esc(r.n)}</button>`).join("")]])}`) : ""}
        ${plates ? Atlas.fold("m-plates", "From the book", plates) : ""}
      </div>`;
  };

  /** An area's layer rows, surface first. */
  const LAYERS = [["top", "On top"], ["under", "Under it"], ["deep", "Deepest"]];
  /** The tour step that shows a region's pick: a muscle in the movement's box (2), any other muscle in its team (3), or the movement (2). */
  const tourStep = (r, move, muscle) => {
    const mv = move && r.moves.find((x) => x.id === move);
    if (muscle) return mv && [...mv.prime, ...mv.help].includes(muscle) ? 1 : 2;
    return mv ? 1 : 0;
  };

  /** A region's card: what it is, its movements, its muscles in teams, and where the course works it. */
  function regionFacts(r, mv, mid) {
    const chip = (id) => `<button class="chip" data-rmus="${id}" aria-pressed="${id === mid}">${esc(byId[id].n)}${inPool(byId[id]) ? "" : ' <span class="muted">(Everything)</span>'}</button>`;
    const inMove = Boolean(mid && mv && [...mv.prime, ...mv.help].includes(mid));
    const home = mid && !inMove ? r.areas.find((a) => Atlas.areaMuscles(a).includes(mid)) : null;
    const moveRow = (of, label) => `<div class="move-row"><span class="eyebrow">${label}</span><div class="chips">${r.moves.filter((x) => x.of === of).map((x) =>
      `<button class="chip" data-rmove="${x.id}" aria-pressed="${Boolean(mv && mv.id === x.id)}" title="${esc(x.term)}">${esc(x.n)}</button>`).join("")}</div></div>`;
    const fn = Atlas.footnotes();
    const box = mv ? `<div class="move-box" aria-live="polite">
        <p><b>${esc(mv.n)}</b> <span class="muted">(${esc(mv.term)})</span></p>
        <div class="oia"><span class="eyebrow"><span class="swatch prime"></span>Main movers</span><div class="chips">${mv.prime.map(chip).join("")}</div></div>
        ${mv.help.length ? `<div class="oia"><span class="eyebrow"><span class="swatch help"></span>Helpers</span><div class="chips">${mv.help.map(chip).join("")}</div></div>` : ""}
        ${inMove ? regionMuscle(r, mid) : ""}
        <p class="muted" style="margin:6px 0 0">${`Main movers are bright orange on the 3D body and helpers pale, with the other muscles faded${mv.help.some((id) => (Atlas.MUSCLE_LAYERS[id] ?? 0) < Math.min(...mv.prime.map((p) => Atlas.MUSCLE_LAYERS[p] ?? 0))) ? "; helpers that lie over the main movers are peeled away" : ""}.`} Main movers follow ${r.plates.includes("3-24") ? "the book's summary of upper limb muscles (plate 3-24)" : r.plates.includes("3-32") ? "the book's summary of lower limb muscles (plate 3-32)" : "each muscle's action in the book"}; helpers come from each muscle's own action.</p>
        <button class="chip" data-rmove="">Show the whole ${esc(r.n.toLowerCase())}</button>
      </div>` : "";
    const steps = [
      `<div class="card-prose"><p class="lead-p">${esc(r.intro[0])}</p></div>
      ${r.intro.length > 1 ? `<h4 class="card-h">How it works together</h4><div class="card-prose">${r.intro.slice(1).map((p) => `<p>${esc(p)}</p>`).join("")}</div>` : ""}`,
      `<div class="d-section"><h4 class="card-h">Movements</h4><p class="muted" style="margin:0 0 6px">Pick one to see which muscles make it.</p>
        ${r.parts.map((pt) => moveRow(pt.id, pt.n)).join("")}${box}</div>`,
      `<div class="d-section"><h4 class="card-h">Layers by area</h4><p class="muted" style="margin:0 0 6px">Each area lists the muscles you feel first, then what lies under them. ${GEN_ANAT}</p>
        ${r.areas.map((a) => `<div class="team"><b>${esc(a.n)}</b><p class="muted">${esc(a.d)}</p>
          ${LAYERS.filter(([k]) => a[k].length).map(([k, label]) => `<div class="layer-row"><span class="layer-${k}">${label}</span><div class="chips">${a[k].map(chip).join("")}</div></div>`).join("")}
          ${a === home ? regionMuscle(r, mid) : ""}</div>`).join("")}</div>`,
      `${r.cautions.length ? `<div class="caution"><b>Cautions</b><ul class="card-list">${r.cautions.map((c) => `<li>${Atlas.linkText(c.t)}${fn.cite(c.ref)}</li>`).join("")}</ul></div>` : ""}
      <h4 class="card-h">In the course</h4><ul class="card-list">${r.course.map((c) => `<li>${Atlas.linkText(c.t)}${fn.cite(c.ref)}</li>`).join("")}</ul>
      ${fromPlates(r.plates)}
      ${regionCheck(r)}
      ${fn.list()}`,
    ];
    const all = tourAll(), i = Math.min(S.tstep, steps.length - 1);
    return `<div class="card-top"><span class="eyebrow">Body region</span>
        <button class="chip tour-all" type="button" data-tall aria-pressed="${all}">${all ? "Show as steps" : "See it all"}</button></div>
      <h3 class="lens-muscle">${esc(r.n)}</h3>
      <div class="src">Netter plates ${r.plates.map(esc).join(", ")}</div>
      ${all ? steps.join("") : `<ol class="tour-steps" aria-label="Tour steps">${TOUR.map((t, k) =>
        `<li><button type="button" data-tstep="${k}" aria-current="${k === i ? "step" : "false"}"><span>${k + 1}</span>${t}</button></li>`).join("")}</ol>
      <div class="tour-body">${steps[i]}</div>
      <div class="tour-nav">
        <button class="btn ghost" type="button" data-tstep="${i - 1}"${i === 0 ? " disabled" : ""}>← ${i > 0 ? TOUR[i - 1] : "Back"}</button>
        <span class="muted">${i + 1} of ${TOUR.length}</span>
        <button class="btn" type="button" data-tstep="${i + 1}"${i === TOUR.length - 1 ? " disabled" : ""}>${i < TOUR.length - 1 ? TOUR[i + 1] : "Next"} →</button>
      </div>`}`;
  }
  /** Where to test yourself on a region tour's worksheet-style questions (review cards rq:<region>-<id>). */
  const regionCheck = (r) => Atlas.studyLink((Atlas.REGION_CHECKS[r.id] || []).map((q) => `rq:${r.id}-${q.id}`));
  /** Where a region question's answer comes from: its own ref, or the plates of the muscles it asks about. */
  Atlas.regionCheckRef = (q) => q.ref || (() => {
    const plates = [...new Set(q.mus.map((id) => byId[id].plate))];
    return `Netter plate${plates.length > 1 ? "s" : ""} ${plates.join(", ")}`;
  })();
  /** One muscle, summed up inside the region card, with the way to its full card and back to the region. */
  function regionMuscle(r, id) {
    const m = byId[id], g = !Atlas.examOnly() && Atlas.MUSCLE_GUIDE[id];
    return `<div class="rmus-box" aria-live="polite">
      <div class="card-top"><b>${esc(m.n)}</b>${examTag(m)}</div>
      ${g ? `<p>${esc(g.does)} ${GEN_ANAT}</p>` : ""}
      ${m.a ? `<div class="oia"><span class="eyebrow">Action</span><p>${esc(m.a)}</p></div>` : ""}
      ${g ? `<div class="oia"><span class="eyebrow">How to find it ${GEN_ANAT}</span><p>${esc(g.find)}</p></div>` : ""}
      <div class="chips"><button class="chip" data-muscle="${id}">Open full card</button><button class="chip" data-rmus="">Show the whole ${esc(r.n.toLowerCase())}</button></div>
    </div>`;
  }
  function showRegion(r) {
    const mv = S.move && r.moves.find((x) => x.id === S.move);
    const mid = S.rmus && byId[S.rmus] ? S.rmus : null;
    if (mid) {
      const m = byId[mid], v = viewer;
      if (v) v.loaded.then((ok) => { if (!ok) return; S.peelTo(Atlas.MUSCLE_LAYERS[mid] ?? 0); v.setGhost(false); v.focusMuscle(mid, { side: m.v, turn: true }); });
      $("#mus-card").innerHTML = regionFacts(r, mv, mid);
      return;
    }
    const depth = (id) => Atlas.MUSCLE_LAYERS[id] ?? 0;
    const lit = mv ? mv.prime : regionMembers(r);
    const layer = Math.min(...lit.map(depth));
    /* A helper above the main movers' layer would cover them, so it stays in the card but not on the body. */
    const help = mv ? mv.help.filter((id) => depth(id) >= layer) : [];
    const all = [...lit, ...help];
    const sides = all.map((id) => byId[id].v).filter(Boolean);
    const side = sides.filter((v) => v === "back").length > sides.length / 2 ? "back" : "front";
    const v = viewer;
    if (v) v.loaded.then((ok) => { if (!ok) return; S.peelTo(layer); v.setGhost(Boolean(mv)); v.focusMuscles(lit, { side, help, attach: false, reveal: Boolean(mv) }); });
    $("#mus-card").innerHTML = regionFacts(r, mv, null);
  }

  function showMuscle(m) {
    const v = viewer;
    if (v) v.loaded.then((ok) => { if (ok) { S.peelTo(Atlas.MUSCLE_LAYERS[m.id] ?? 0); v.setGhost(false); v.focusMuscle(m.id, { side: m.v, turn: true }); } });
    const { pts, chs } = overBody([m]);
    const kata = kataFor(pts), moves = movesFor(m);
    $("#mus-card").innerHTML = `
      ${Atlas.muscleFacts(m, { pic: S.no3d, keys: S.no3d ? {} : endKeys(m), extra: onBody({ moves, chs, pts, kata }) })}
      ${!S.no3d && viewer && viewer.map && !viewer.map[m.id] ? '<p class="muted pull-why">This muscle isn\'t in the 3D model.</p>' : ""}`;
  }

  /** The movements, channels, points and kata steps over a muscle or group, folded: labeled rows of links. */
  function onBody({ moves = [], chs, pts, kata }) {
    const rows = Atlas.linkRows([
      ["Movement", moves.map(([, id, t]) => `<button class="chip" data-move="${id}">${t}</button>`).join("")],
      ["Channels", chs.map((c) => Atlas.chLink(c, { chip: true })).join("")],
      ["Points", pts.map((id) => Atlas.ptLink(id)).join("")],
      ["Kata", kata.map(kataChip).join("")],
    ]);
    const count = (list, word) => (list.length ? `${list.length} ${word}${list.length > 1 ? "s" : ""}` : "");
    const sum = [count(chs, "channel"), count(pts, "point")].filter(Boolean).join(", ");
    return rows ? Atlas.fold("m-body", `On the body <span class="fold-sum">${sum}</span>`, `${rows}
      ${pts.length ? `<p class="muted" style="font-size:12.5px;margin:8px 0 0">The points and kata steps come from approximate landmark positions.</p>` : ""}`) : "";
  }


  /** A muscle group's location, actions and members, in the card beside the figures. */
  function groupFacts(g) {
    const chip = (id) => `<button class="chip" data-muscle="${id}">${esc(byId[id].n)}${inPool(byId[id]) ? "" : ' <span class="muted">(Everything)</span>'}</button>`;
    return `<div class="card-top"><h3 class="lens-muscle">${esc(g.n)}</h3>${g.exam ? '<span class="exam-tag" title="On the Chuden exam list, Handbook 4.55-4.61">Exam</span>' : ""}</div>
      <p class="card-sub">Muscle group · ${esc(g.ref)} · Netter plate ${g.plates.map(esc).join(", ")}</p>
      ${Atlas.glance([["What it does", esc(g.act), "", true], ["Where it is", esc(g.loc)], ...(g.note ? [["Note", esc(g.note)]] : [])])}
      <h4 class="card-h">Its muscles</h4><div class="linked">${g.members.map(chip).join("")}</div>`;
  }
  function showGroup(g) {
    const ms = g.members.map((id) => byId[id]);
    const sides = ms.map((m) => m.v).filter(Boolean);
    const side = sides.filter((v) => v === "back").length > sides.length / 2 ? "back" : "front";
    const v = viewer;
    const layer = Math.min(...g.members.map((id) => Atlas.MUSCLE_LAYERS[id] ?? 0));
    if (v) v.loaded.then((ok) => { if (!ok) return; S.peelTo(layer); v.setGhost(false); v.focusMuscles(g.members, { side }); });
    const { pts, chs } = overBody(ms);
    const kata = kataFor(pts);
    $("#mus-card").innerHTML = `
      ${groupFacts(g)}
      <p class="muted pull-why">${S.no3d ? "" : "All of its muscles are highlighted in orange on the 3D body, with their origins and insertions on the bone. "}Pick one of its muscles to see it alone.</p>
      <div class="folds">${onBody({ chs, pts, kata })}</div>
      ${fromPlates(g.plates)}`;
  }

  /*
   * The color of each end of a muscle on the 3D body, as a swatch for its row's label, once the
   * model has loaded. An end the model has no area for gets none.
   */
  function endKeys(m) {
    const map = viewer && viewer.map && viewer.map[m.id];
    if (!map) return {};
    return Object.fromEntries([["o", "Origin"], ["i", "Insertion"]].map(([k, word]) => {
      const on = [map[k].length ? "bone" : "", ...Atlas.tissueAt(m.id, k).map((t) => t.n.toLowerCase())].filter(Boolean);
      return [k, on.length ? `<span class="end-key ${k}" title="${word}: this color on the ${esc(on.join(" and the "))} of the 3D body"></span>` : ""];
    }));
  }

  /* ---------- Bones and joints ---------- */
  Atlas.boneOnExam = (name) => !Atlas.BONES_OFF_EXAM.has(name);
  /* The joints a bone card lists: those naming the bone's first word among their bones, plus Atlas.MORE_JOINTS. */
  const jointsOf = (name) => {
    const key = name.split(/[ (]/)[0].toLowerCase();
    const more = Atlas.MORE_JOINTS[name] || [];
    return Atlas.JOINTS.filter((j) => more.includes(j.name) || (j.bones || []).some((x) => x.toLowerCase().includes(key)));
  };
  /* The bone card a joint opens on: the first on the exam that lists it, else the first that does. */
  const jointHome = (joint) => {
    const homes = Atlas.BONES.filter((b) => jointsOf(b.name).some((j) => j.name === joint));
    return (homes.find((b) => Atlas.boneOnExam(b.name)) || homes[0]).name;
  };
  /* Joints seen from behind; the rest are framed from the front. */
  const BACK_JOINTS = /sacro-iliac|zygapophysial|costovertebral|lumbosacral|sacrococcygeal|atlanto/i;
  /**
   * What the 3D body shows for some landmarks: a dot on the bone for each spot, the
   * bones or ligaments for each landmark that spans them, and the side to look from
   * (whichever side most of them face).
   */
  function landmarks3d(ids) {
    const spots = [], pieces = [], back = [];
    ids.forEach((id) => {
      const l = Atlas.LM3D[id];
      if (!l) return;
      if (l.p) spots.push({ p: l.p, label: Atlas.LANDMARKS[id].n });
      else pieces.push(...l.parts);
      back.push(l.p ? l.p[5] < 0 : l.v === "back");
    });
    return { spots, pieces, view: back.filter(Boolean).length * 2 > back.length ? "back" : "front" };
  }

  function bones() {
    S.redraw = null;
    /* Hiding the dots lets you find a landmark on the bare bone first; one picked from the card still shows. */
    let marks = Atlas.store.get("anatMarks", true);
    const palpIds = Object.keys(Atlas.LANDMARKS).filter((k) => Atlas.LANDMARKS[k].palp);
    const regionOf = (id) => Atlas.BONES.find((b) => b.name === Atlas.LANDMARKS[id].b).region;
    $("#anat-body").innerHTML = `
      <div class="anat-grid bones-grid">
        <div class="rail panel">
          <div class="seg rail-seg" role="group" aria-label="List to pick from"><button type="button" data-rail="bones">Bones</button><button type="button" data-rail="palp">Palpable</button></div>
          <div data-list="palp">
            <p class="muted anat-count">The bony landmarks the handbook expects you to find by touch (Handbook 4.64).</p>
            <div id="palp-items" class="anat-list"><button type="button" data-all>Show all on the body</button>${BONE_REGIONS.map(([label, regs]) => {
              const ids = palpIds.filter((k) => regs.includes(regionOf(k)));
              return ids.length ? `<h4>${label}</h4>${ids.map((k) => `<button type="button" data-palp="${k}">${esc(Atlas.LANDMARKS[k].n)}</button>`).join("")}` : "";
            }).join("")}</div>
          </div>
          <div data-list="bones">
          <p class="muted anat-count">${Atlas.examOnly()
            ? `${Atlas.BONES.length - Atlas.BONES_OFF_EXAM.size} bones. The exam leaves out the individual carpals, tarsals and sesamoids (Handbook 4.54).`
            : `All ${Atlas.BONES.length} bones, including the carpals, tarsals and sesamoids the exam leaves out (Handbook 4.54).`}</p>
          <div id="bone-items" class="anat-list">${BONE_REGIONS.map(([label, regs]) => {
            const bs = Atlas.BONES.filter((b) => regs.includes(b.region) && !(Atlas.examOnly() && Atlas.BONES_OFF_EXAM.has(b.name)));
            return bs.length ? `<h4>${label}</h4>${bs.map((b) => `<button data-bone="${esc(b.name)}">${esc(b.name)}</button>`).join("")}` : "";
          }).join("")}</div>
          </div>
        </div>
        ${figColumn("bone", "", `
          <h3>Body</h3><div class="sw-list">${layerRow("Muscles", "muscles", false)}${layerRow("Ligaments", "joints", false)}${SKIN}</div>
          <h3>Overlays</h3><div class="sw-list">${Atlas.switchRow({ name: "Landmarks", on: marks, attrs: 'id="bone-marks"' })}</div>`)}
        <div class="panel anat-card" id="bone-card"></div>
      </div>`;
    /*
     * What is on show: palp, a bone, a landmark or a joint. A muscle picked from its card adds show
     * (the muscle, drawn over the bones) or spot (one muscle's place: {id, m}) until the next pick.
     */
    let sel = { kind: "palp" };
    const boneIds = (name) => Object.keys(Atlas.LANDMARKS).filter((k) => Atlas.LANDMARKS[k].b === name);
    function draw() {
      const side = sel.side || "L";
      const shown = (ids) => (marks || sel.kind === "lm" ? ids : []);
      const v = viewer;
      if (!v) return Promise.resolve();
      if (sel.show) return v.loaded.then((ok) => ok && v.showOverBones(sel.show, side, Atlas.MUSCLES.find((m) => m.id === sel.show).v));
      let spec;
      if (sel.spot) {
        const { spots, pieces, view } = landmarks3d([sel.spot.id]), m = Atlas.MUSCLES.find((x) => x.id === sel.spot.m);
        spec = { pieces: pieces.length ? pieces : Atlas.BONE3D[sel.name], spots, side, view,
          areas: [{ id: m.id, o: m.ol.includes(sel.spot.id), i: m.il.includes(sel.spot.id), ends: true }] };
      } else if (sel.kind === "palp") spec = { spots: shown(landmarks3d(palpIds).spots) };
      else if (sel.kind === "bone") {
        const { spots, view } = landmarks3d(boneIds(sel.name));
        spec = { pieces: Atlas.BONE3D[sel.name], spots: shown(spots), both: true, side, view };
      } else if (sel.kind === "lm") {
        const { spots, pieces, view } = landmarks3d([sel.id]);
        /* Every landmark the panel lists sits on a listed bone; soft tissue (fascia, retinacula) never appears here. */
        spec = { pieces: pieces.length ? pieces : Atlas.BONE3D[Atlas.LANDMARKS[sel.id].b], spots, side, view,
          areas: attached([sel.id]).map(({ m }) => ({ id: m.id, o: m.ol.includes(sel.id), i: m.il.includes(sel.id) })) };
      } else {
        const j = Atlas.JOINT3D[sel.name], view = BACK_JOINTS.test(sel.name) ? "back" : "front";
        /* A joint shows its ligaments; the cranial sutures and others with none in the model light their bones. */
        spec = { pieces: j.parts.length ? j.parts : j.bones, side, view };
      }
      return v.loaded.then((ok) => {
        if (!ok) return undefined;
        const done = v.focusAnatomy(spec).then((colors) => { if (colors && v === viewer) showKeys(colors); });
        if (sel.kind === "palp") v.view("front");
        return done;
      });
    }
    /* The open landmark's color keys. Pointing at a muscle's line, or pressing its key, grays the other areas. */
    let pinned = null;
    function showKeys(colors) {
      pinned = null;
      const open = card.querySelector(".open-row[data-lm][aria-expanded='true']");
      if (!open) return;
      const body = open.nextElementSibling;
      body.querySelectorAll(".area-key").forEach((k) => {
        const color = colors[k.dataset.area];
        k.hidden = false;
        k.disabled = !color;
        k.style.setProperty("--area", color || "transparent");
        k.title = color ? "Show only this muscle's area" : "No area in the 3D model";
        k.setAttribute("aria-pressed", "false");
      });
      const hint = body.querySelector(".area-hint");
      if (hint) hint.hidden = !Object.values(colors).some(Boolean);
    }
    const lightArea = (id) => { if (viewer) viewer.highlightArea(id); };
    const areaOf = (t) => { const k = !sel.show && t && t.closest(".attach-line")?.querySelector(".area-key:not(:disabled)"); return k ? k.dataset.area : null; };
    const start3d = () => makeViewer($("#bone-3d"), { onBone: pickPiece })
      .then((v) => whenLoaded(v, () => { v.setGhost(true); v.setLayer("muscles", false); draw(); }));
    bindFigures("bone", start3d);
    $("#bone-marks").addEventListener("change", (e) => {
      marks = e.target.checked;
      Atlas.store.set("anatMarks", marks);
      draw();
    });

    const card = $("#bone-card");
    /* The bone whose card is open, or null on the opening card. */
    let shown = null;
    /* Match the lists, the card's rows and its tabs to the selection, without rebuilding them. */
    function mark() {
      $("#palp-items").querySelectorAll("button").forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.palp ? sel.kind === "lm" && b.dataset.palp === sel.id : sel.kind === "palp")));
      $("#bone-items").querySelectorAll("[data-bone]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.bone === shown)));
      card.querySelectorAll(".open-row").forEach((b) => {
        const on = b.dataset.lm ? sel.kind === "lm" && b.dataset.lm === sel.id : sel.kind === "joint" && b.dataset.joint === sel.name;
        b.setAttribute("aria-expanded", String(on));
        b.nextElementSibling.hidden = !on;
      });
      card.classList.toggle("muscle-on", Boolean(sel.show));
      card.querySelectorAll("[data-show]").forEach((b) => {
        const on = b.dataset.show === sel.show;
        b.setAttribute("aria-pressed", String(on));
        b.nextElementSibling.hidden = !on;
        b.closest(".attach-row, .attach-line").classList.toggle("picked", on);
      });
      card.querySelectorAll("[data-spot]").forEach((b) =>
        b.setAttribute("aria-pressed", String(Boolean(sel.spot) && b.dataset.spot === sel.spot.id && b.dataset.of === sel.spot.m)));
    }
    /* A muscle or place picked on the card shows on the bones without leaving it; picking it again takes it away. */
    function overlay(extra) {
      const { show, spot, ...base } = sel;
      /* From the Muscles tab the view goes back to the whole bone, not to a landmark or joint open in another tab. */
      sel = { ...(S.boneTab === "muscles" ? { kind: "bone", name: shown, side: base.side } : base), ...extra };
      mark();
      if (extra.show || extra.spot) revealFigure();
      return draw();
    }
    function showMuscle(id) {
      /* Nothing to draw it on, or not in the model: its card is the next best. */
      if (S.no3d || (viewer && viewer.map && !viewer.map[id])) { Atlas.go("anatomy", id); return; }
      overlay(sel.show === id ? {} : { show: id });
    }
    function showSpot(id, m) {
      if (S.no3d) { selectLandmark(id); return; }
      overlay(sel.spot && sel.spot.id === id && sel.spot.m === m ? {} : { spot: { id, m } });
    }
    function pinArea(id) {
      pinned = pinned === id ? null : id;
      card.querySelectorAll(".area-key").forEach((k) => k.setAttribute("aria-pressed", String(k.dataset.area === pinned)));
      lightArea(pinned);
      if (pinned) viewer.faceArea(pinned, sel.side || "L");
    }
    function showRail(id) {
      S.rail = id;
      $("#anat-body").querySelectorAll("[data-rail]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.rail === id)));
      $("#anat-body").querySelectorAll("[data-list]").forEach((l) => { l.hidden = l.dataset.list !== id; });
    }
    /* The chosen tab stays while you move between bones; a bone without it opens its first one. */
    function showTab(want) {
      const tabs = [...card.querySelectorAll("[role='tab']")];
      if (!tabs.length) return;
      const id = (tabs.find((t) => t.dataset.tab === want) || tabs[0]).dataset.tab;
      tabs.forEach((t) => {
        const on = t.dataset.tab === id;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        $("#bone-panel-" + t.dataset.tab).hidden = !on;
      });
    }
    function showPalp() {
      shown = null;
      sel = { kind: "palp" };
      card.innerHTML = `<span class="eyebrow">Anatomy</span><h3 class="lens-muscle">Bones and joints</h3>
        <p style="margin:0">Pick a palpable landmark or a bone from the list, or click a bone on the 3D body. The body is marking the palpable landmarks now.</p>`;
      mark();
      draw();
    }
    function boneCard(name) {
      shown = name;
      const b = Atlas.BONES.find((x) => x.name === name);
      const joints = jointsOf(name);
      const ids = boneIds(name);
      const also = unplaced(b, ids);
      const ms = attached(ids);
      const book = fromPlates([b.plate, ...(RELATED_PLATES[name] || []), ...joints.map((j) => j.plate)], false, true);
      const tabs = [
        ["spots", "Landmarks", ids.length, ids.length || also.length ? `
          ${ids.length ? `<p class="muted tab-hint">Pick one to find it on the body and see what attaches there.</p>` : ""}
          ${ids.map((id) => landmarkRow(id)).join("")}
          ${also.length ? `<p class="muted also-named"><b>${ids.length ? "Also named" : "Named"} in Netter:</b> ${also.map(esc).join("; ")}</p>` : ""}` : ""],
        ["muscles", "Muscles", ms.length, ms.length ? `<p class="muted tab-hint">${Atlas.examOnly() ? "The exam muscles" : "The muscles"} that attach to this bone, and where. Pick a muscle to see it on the bones, or a place to turn to it.</p>${ms.map(({ m, spots }) =>
          `<div class="attach-row">${muscleCell(m)}<span class="attach-spots">${spots.map((id) =>
            `<span><button type="button" class="inplace" data-spot="${id}" data-of="${m.id}" aria-pressed="false">${esc(Atlas.LANDMARKS[id].n)}</button> ${endHtml(m, id)}</span>`).join("")}</span></div>`).join("")}` : ""],
        ["joints", "Joints", joints.length, joints.map(jointRow).join("")],
        ["book", "Book", 0, book],
      ].filter(([, , , body]) => body);
      card.innerHTML = `
        <span class="eyebrow">${esc(b.region)}</span><h3 class="lens-muscle">${esc(b.name)}</h3><p class="card-sub">Netter plate ${esc(b.plate)}</p>
        ${b.notes ? `<div class="card-prose" style="margin-top:10px"><p>${esc(b.notes)}</p></div>` : ""}
        ${!Atlas.BONE3D[name].length ? `<p class="muted" style="margin:0">Not in the 3D model.</p>` : ""}
        <div class="card-tabs" role="tablist" aria-label="About this bone">${tabs.map(([id, label, count]) =>
          `<button type="button" role="tab" id="bone-tab-${id}" data-tab="${id}" aria-controls="bone-panel-${id}">${label}${count ? ` <span class="tab-n">${count}</span>` : ""}</button>`).join("")}</div>
        ${tabs.map(([id, , , body]) => `<div role="tabpanel" id="bone-panel-${id}" aria-labelledby="bone-tab-${id}">${body}</div>`).join("")}`;
      card.scrollTop = 0;
    }
    function select(next, bone, tab) {
      sel = { ...next, side: next.side || sel.side };
      if (shown !== bone) boneCard(bone);
      showTab(tab);
      mark();
      draw();
    }
    const showBone = (name, side = "L") => select({ kind: "bone", name, side }, name, S.boneTab);
    const selectLandmark = (id) => select({ kind: "lm", id }, Atlas.LANDMARKS[id].b, S.boneTab = "spots");
    const showJoint = (name, bone) => select({ kind: "joint", name }, bone, S.boneTab = "joints");
    /* Bring the picked item into the list's own scroll area, leaving the page where it is. */
    function revealPick() {
      const rail = $("#anat-body .rail"), b = rail.querySelector("[data-list]:not([hidden]) [aria-pressed='true']");
      if (!b) return;
      const r = rail.getBoundingClientRect(), p = b.getBoundingClientRect();
      if (p.top < r.top || p.bottom > r.bottom) rail.scrollTop += p.top - r.top - rail.clientHeight / 2;
    }
    /* The same for the card's open row. */
    function revealRow() {
      const row = card.querySelector(".open-row[aria-expanded='true']");
      if (row) card.scrollTop = Math.max(0, row.offsetTop - card.clientHeight / 6);
    }
    /* A click on the 3D skeleton picks that bone, on the side clicked. Teeth and cartilages have no entry. */
    function pickPiece(piece) {
      const left = piece.replace(/\.r$/, ".l");
      /* The ilium is also part of the hip bone's entry, so the entry with the fewest pieces is the one clicked. */
      const name = Object.keys(Atlas.BONE3D).filter((k) => Atlas.BONE3D[k].includes(left))
        .sort((a, b) => Atlas.BONE3D[a].length - Atlas.BONE3D[b].length)[0];
      if (!name) return;
      showBone(name, piece.endsWith(".r") ? "R" : "L");
      Atlas.setHash("bone-" + encodeURIComponent(name));
      revealPick();
    }
    /* What you pick is a step for the Back button; switching lists or tabs isn't. */
    $("#anat-body .rail").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.rail) showRail(b.dataset.rail);
      else if (b.dataset.bone) { showBone(b.dataset.bone); Atlas.setHash("bone-" + encodeURIComponent(b.dataset.bone)); }
      else if (b.dataset.palp) { selectLandmark(b.dataset.palp); revealRow(); Atlas.setHash("lm-" + b.dataset.palp); }
      else { showPalp(); Atlas.setHash("anatomy"); }
    });
    ["pointerover", "focusin"].forEach((ev) => card.addEventListener(ev, (e) => {
      if (e.pointerType !== "touch" && areaOf(e.target)) lightArea(areaOf(e.target));
    }));
    ["pointerout", "focusout"].forEach((ev) => card.addEventListener(ev, (e) => {
      if (e.pointerType !== "touch" && areaOf(e.target) && areaOf(e.relatedTarget) !== areaOf(e.target)) lightArea(pinned);
    }));
    card.addEventListener("click", (e) => {
      const key = e.target.closest(".area-key");
      if (key) {
        if (sel.show) overlay({}).then(() => pinArea(key.dataset.area));
        else pinArea(key.dataset.area);
        return;
      }
      const pick = e.target.closest("[data-show], [data-spot]");
      if (pick) {
        if (pick.dataset.show) showMuscle(pick.dataset.show);
        else showSpot(pick.dataset.spot, pick.dataset.of);
        return;
      }
      const t = e.target.closest("[role='tab']");
      if (t) { showTab(S.boneTab = t.dataset.tab); return; }
      const row = e.target.closest(".open-row");
      if (!row) return;
      if (row.getAttribute("aria-expanded") === "true") { showBone(shown, sel.side); Atlas.setHash("bone-" + encodeURIComponent(shown)); }
      else if (row.dataset.lm) { selectLandmark(row.dataset.lm); Atlas.setHash("lm-" + row.dataset.lm); }
      else { showJoint(row.dataset.joint, shown); Atlas.setHash("joint-" + encodeURIComponent(row.dataset.joint)); }
    });
    card.addEventListener("keydown", (e) => {
      const t = e.target.closest("[role='tab']");
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!t || !step) return;
      const tabs = [...card.querySelectorAll("[role='tab']")];
      const next = tabs[(tabs.indexOf(t) + step + tabs.length) % tabs.length];
      e.preventDefault();
      showTab(S.boneTab = next.dataset.tab);
      next.focus();
    });
    /* A deep link (Atlas.anatomyGo) names what to open; otherwise start on the palpable landmarks. */
    const open = (go) => {
      if (go.lm) selectLandmark(go.lm);
      else if (go.joint) showJoint(go.joint, go.bone);
      else showBone(go.bone);
      revealRow();
    };
    S.reselect = (go) => { open(go); return true; };
    const go = S.pending;
    S.pending = null;
    showRail(S.rail || (go && !(go.lm && Atlas.LANDMARKS[go.lm].palp) ? "bones" : "palp"));
    if (go) open(go); else showPalp();
    revealPick();
  }

  /* ---------- The bone card's rows ---------- */
  /* A muscle's name shows it on the bones; picked, it offers the way to its own card. */
  const muscleCell = (m) => `<span class="attach-name"><button type="button" class="inplace" data-show="${m.id}" aria-pressed="false">${esc(m.n)}</button><button type="button" class="linkish" data-muscle="${m.id}" aria-label="Open the ${esc(m.n)} card" hidden>Open muscle card</button></span>`;
  const endOf = (m, id) => [m.ol.includes(id) ? "origin" : "", m.il.includes(id) ? "insertion" : ""].filter(Boolean).join(" and ");
  /* The same words, which take the body's origin and insertion colors while the muscle is shown. */
  const endHtml = (m, id) => `<span class="muted">${endOf(m, id).replace(/origin|insertion/g, (w) => `<span class="end-${w[0]}">${w}</span>`)}</span>`;
  /** The muscles on any of these landmarks, by name, each with the landmarks it attaches to. */
  const attached = (ids) => Atlas.MUSCLES.filter((m) => m.v && inPool(m))
    .map((m) => ({ m, spots: ids.filter((id) => endOf(m, id)) })).filter((x) => x.spots.length)
    .sort((a, b) => a.m.n.localeCompare(b.m.n));
  /* Netter's names for spots the body marks under a name that doesn't contain them. */
  const PLACED = { Pubis: ["pubic ramus"], Ulna: ["ulnar tuberosity"], Ilium: ["wing (ala) / iliac fossa"] };
  const words = (t) => t.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w && !["of", "the", "and"].includes(w));
  /** The landmarks the book names on a bone that the 3D body doesn't mark. */
  const unplaced = (b, ids) => (b.landmarks || []).filter((name) => !(PLACED[b.name] || []).includes(name)
    && !ids.some((id) => { const marked = words(Atlas.LANDMARKS[id].n); return words(name).every((w) => marked.includes(w)); }));
  /* A row that opens in place: its button, then the detail it shows. */
  const openRow = (attrs, title, side, body) =>
    `<button type="button" class="open-row" ${attrs} aria-expanded="false"><span class="open-t">${title}</span>${side}</button><div class="open-body" hidden>${body}</div>`;

  function landmarkRow(id) {
    const l = Atlas.LANDMARKS[id], ms = attached([id]);
    const facts = Atlas.inDeck("lm:" + id) ? Atlas.deckCard("lm:" + id, "Bone") : l.note ? `<div class="note-box">${esc(l.note)}</div>` : "";
    return openRow(`data-lm="${id}"`, esc(l.n),
      `${l.palp ? `<span class="palp-tag" title="You find it by touch (Handbook 4.64)">Palpable</span>` : ""}${ms.length ? `<span class="open-n">${ms.length} muscle${ms.length > 1 ? "s" : ""}</span>` : ""}`,
      `${facts}${ms.map(({ m }) => `<div class="attach-line"><button type="button" class="area-key" data-area="${m.id}" aria-label="Show only the ${esc(m.n)} area" hidden></button>${muscleCell(m)}${endHtml(m, id)}</div>`).join("")
        + (ms.length ? `<p class="muted area-hint" hidden>Each color is that muscle's whole area on this bone, which can reach past the landmark. Press a color to see it alone, or a name to see the whole muscle; a dashed box has no area in the 3D model.</p>` : "")
        || `<p class="muted">${Atlas.examOnly() ? "No muscle on the exam list attaches here." : "No muscle in this atlas is placed on it."}</p>`}`);
  }

  function jointRow(j) {
    const exam = /knee \(tibiofemoral\)/i.test(j.name);
    const rows = [
      ...((j.movements || []).length ? [["Moves", esc(j.movements.join(", "))]] : []),
      ...((j.ligaments || []).length ? [["Ligaments and structures", esc(j.ligaments.join(", "))]] : []),
    ];
    return openRow(`data-joint="${esc(j.name)}"`, esc(j.name), exam ? `<span class="exam-tag" title="Handbook 4.54">Exam: knee structure</span>` : "",
      `<p class="card-sub">${esc(j.type || "")} · plate ${esc(j.plate)}</p>
      ${rows.length ? Atlas.glance(rows) : ""}${exam ? `<p><a class="chip" href="#knee-all">Take the knee apart in 3D</a></p>` : ""}
      ${j.notes ? `<p class="muted">${esc(j.notes)}</p>` : ""}`);
  }
})();
