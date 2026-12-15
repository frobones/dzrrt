/*
 * Anatomy view: bones and muscles from Netter's Anatomy Coloring Book, the course's
 * anatomy text (Handbook 4.54), tied to the channels, points and kata.
 * Panels: a muscle explorer, bones and joints with their landmarks, and a quiz, each
 * showing the body in 3D (docs/js/viewer3d.js, loaded on demand) or on the 2D figure.
 * Muscle and bone cards carry the book's plate summaries and clinical notes.
 * The site-wide Exam | Everything switch (Atlas.examOnly) scopes the muscles, quiz and bones
 * to what the anatomy study guide covers (Handbook 4.54); Exam is the default.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => Atlas.esc(s);
  const el = (tag, attrs, parent) => Atlas.svgEl(tag, attrs, parent);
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
  /** The book's summary of each plate, folded away, and its clinical notes. */
  function fromPlates(ids, head = true) {
    const ps = [...new Set(ids)].map((id) => PLATE[id]).filter(Boolean);
    return ps.length ? `<div class="d-section">${head ? '<h4 class="card-h">From the book</h4>' : ""}${ps.map((p) => `
      <details class="plate-more"><summary>Plate ${esc(p.id)}: ${esc(p.t)}${p.clin && p.clin.length ? ` <span class="fold-sum">${p.clin.length} clinical note${p.clin.length > 1 ? "s" : ""}</span>` : ""}</summary><p>${esc(p.d)}</p>
      ${(p.clin || []).map((c) => `<div class="note-box"><b>${esc(c.t)}.</b> ${esc(c.d)}</div>`).join("")}</details>`).join("")}</div>` : "";
  }
  const S = { panel: "muscles", muscle: null, group: null, region: null, move: null, rmus: null, tstep: 0, dim: Atlas.dim("anatomy") };
  /* A region tour runs as steps; "See it all" shows every step on one card, and is remembered. */
  const TOUR = ["The region", "Movements", "Layers by area", "Course and cautions"];
  const tourAll = () => Atlas.store.get("tourAll", false);
  let viewer = null, viewerRequest = 0;
  /* The panel re-renders on a deep link or a scope change; only the newest request may keep its viewer. */
  async function makeViewer(host, opts) {
    const request = ++viewerRequest;
    dropViewer();
    const v = await Atlas.load3D(host, opts);
    if (!v) return null;
    if (request !== viewerRequest) { v.dispose(); return null; }
    viewer = v;
    Atlas.viewer3d = v;
    return v;
  }
  /* Browsers allow only a few WebGL contexts, so a panel's viewer goes when the panel does. */
  function dropViewer() {
    if (viewer) { viewer.dispose(); viewer = Atlas.viewer3d = null; }
  }
  /* Runs fn once v has loaded, unless a panel change dropped v (and its panel) while the model loaded. */
  function whenLoaded(v, fn) {
    if (v) v.loaded.then((ok) => { if (ok && v === viewer) fn(v); });
  }

  const CREDIT = `3D model: <a href="https://github.com/Z-Anatomy/Models-of-human-anatomy">Z-Anatomy</a> (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), built on <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/">BodyParts3D</a>, © The Database Center for Life Science (CC BY 4.0). Simplified for the web; see <a href="models/README.md">models/README.md</a>.`;
  const TURN = `<div class="seg" role="group" aria-label="Turn the body"><button data-side="front">Front</button><button data-side="back">Back</button></div>`;
  /*
   * The 3D/2D switch, the 3D toolbar and both figure hosts, for every panel that shows the body.
   * both: controls that apply to either figure type, so they stay visible in 2D.
   */
  function figColumn(id, tools, both = "") {
    const d3 = S.dim === "3d";
    return `<div class="anat-figcol">
      <div class="v3d-bar">
        <div class="seg" id="${id}-dim" role="group" aria-label="Figure type">
          <button data-dim="3d" aria-pressed="${d3}">3D</button><button data-dim="2d" aria-pressed="${!d3}">2D</button>
        </div>
        <div class="v3d-tools" id="${id}-tools" ${d3 ? "" : "hidden"}>${TURN}${tools}</div>
        ${both}
      </div>
      <div class="v3d-host" id="${id}-3d" ${d3 ? "" : "hidden"}></div>
      <p class="v3d-credit" id="${id}-credit">${d3 ? CREDIT : Atlas.BODY_CREDIT}</p>
      <div class="figures" id="${id}-figs" ${d3 ? "hidden" : ""}></div>
    </div>`;
  }
  /**
   * Wire a figure column: start3d builds the viewer the first time 3D shows, and redraw
   * shows the current selection after the figure type changes. The toolbar turns the
   * body, toggles layers (data-layer) and sets viewer options (data-opt).
   */
  function bindFigures(id, start3d, redraw) {
    $(`#${id}-dim`).addEventListener("click", (e) => {
      const b = e.target.closest("[data-dim]"); if (!b || b.dataset.dim === S.dim) return;
      S.dim = b.dataset.dim;
      Atlas.setDim("anatomy", S.dim);
      $(`#${id}-dim`).querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      const d3 = S.dim === "3d";
      $(`#${id}-3d`).hidden = $(`#${id}-tools`).hidden = !d3;
      $(`#${id}-credit`).innerHTML = d3 ? CREDIT : Atlas.BODY_CREDIT;
      $(`#${id}-figs`).hidden = d3;
      if (d3 && !$(`#${id}-3d`).childElementCount) start3d();
      redraw();
    });
    $(`#${id}-tools`).addEventListener("click", (e) => { const b = e.target.closest("[data-side]"); if (b && viewer) viewer.view(b.dataset.side); });
    $(`#${id}-tools`).addEventListener("change", (e) => {
      if (!viewer) return;
      const t = e.target;
      if (t.dataset.layer) viewer.setLayer(t.dataset.layer, t.checked);
      else if (t.dataset.opt === "fade") viewer.setFade(t.checked);
      else if (t.dataset.opt === "clickhide") viewer.setClickHides(t.checked);
    });
    if (S.dim === "3d") start3d();
  }

  /* ---------- Geometry: lines of pull and what lies under them ---------- */
  const at = (id) => { const [dx, y] = Atlas.LANDMARKS[id].at; return [CX - dx, y]; };
  const mean = (pts) => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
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
  const muscleChip = (m) => `<button class="chip" data-muscle="${m.id}">${esc(m.n)}</button>`;
  const kataChip = (s) => `<button class="chip" data-kata="${Atlas.KATA.indexOf(s)}">Step ${esc(s.n)} · ${esc(s.t)}</button>`;

  Atlas.views.anatomy = function () {
    const root = $("#view-anatomy");
    root.innerHTML = `
      <p class="view-intro">Bones and muscles from <i>Netter's Anatomy Coloring Book</i>, the course's anatomy text (Handbook 4.54), in our own words with the book's plate numbers. The exam covers the skull, spine and limbs, the palpable landmarks, the knee, and each listed muscle's origin, insertion and action (Handbook 4.54, muscle list 4.55-4.61). <b>Exam</b> shows just that; <b>Everything</b> adds the rest of the book's chapters 2 and 3.</p>
      <div class="anat-bar">
        <div class="seg" id="anat-panels" role="group" aria-label="Section">
          <button data-p="muscles" aria-pressed="true">Muscles</button><button data-p="bones" aria-pressed="false">Bones and joints</button>
          <button data-p="quiz" aria-pressed="false">Quiz</button>
        </div>
        ${Atlas.scopeSwitch("Exam: the anatomy study guide's muscles and bones (Handbook 4.54). Everything: all 188 muscles and 55 bones.")}
      </div>
      <div id="anat-body"></div>`;
    $("#anat-panels").addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (b) panel(b.dataset.p); });
    document.addEventListener("scopechange", () => panel(S.panel));
    panel("muscles");
  };

  /**
   * Open the Anatomy tab on one thing: a muscle id, or {bone}, {lm} (a landmark id) or {joint},
   * which open in Bones and joints. Anything the exam leaves out switches the site to Everything.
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
    if (!Atlas.boneOnExam(bone)) Atlas.setExam(false);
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
    ({ muscles, bones, quiz })[p]();
  }

  /* ---------- Figures ---------- */
  function figures(host) {
    host.innerHTML = "<div></div><div></div>";
    const figs = ["front", "back"].map((v, i) => new Atlas.Figure(host.children[i], v, { onPoint: (id) => Atlas.go("atlas", id) }));
    figs.forEach((f) => f.svg.classList.add("hide-off"));
    return figs;
  }
  /** Each muscle's line of pull on one flat figure, then zoom to take them all in. */
  function drawLines(f, ms) {
    const all = ms.flatMap((m) => drawLine(f, m)), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    const pad = 40, x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad;
    f.zoomTo([x0, y0, Math.max(...xs) + pad - x0, Math.max(...ys) + pad - y0]);
  }
  function drawLine(f, m) {
    const g = f.overlay, o = m.ol.map(at), i = m.il.map(at), co = mean(o), ci = mean(i);
    o.forEach((p) => el("path", { d: `M${p[0]},${p[1]} L${co[0]},${co[1]}`, class: "pull-fan" }, g));
    i.forEach((p) => el("path", { d: `M${p[0]},${p[1]} L${ci[0]},${ci[1]}`, class: "pull-fan" }, g));
    el("path", { d: `M${co[0]},${co[1]} L${ci[0]},${ci[1]}`, class: "pull-band" }, g);
    const dot = (p, id, cls, letter) => {
      const d = el("g", { class: cls }, g);
      el("circle", { cx: p[0], cy: p[1], r: 5 }, d);
      el("text", { x: p[0], y: p[1] + 3, "text-anchor": "middle" }, d).textContent = letter;
      el("title", {}, d).textContent = `${letter === "O" ? "Origin" : "Insertion"}: ${Atlas.LANDMARKS[id].n}`;
    };
    m.ol.forEach((id, k) => dot(o[k], id, "pull-o", "O"));
    m.il.forEach((id, k) => dot(i[k], id, "pull-i", "I"));
    return o.concat(i);
  }

  /* ---------- Muscles ---------- */
  function muscles() {
    S.dim = Atlas.dim("anatomy");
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
          <label><input type="checkbox" data-layer="bones" checked> Bones</label>
          <label><input type="checkbox" data-layer="joints"> Ligaments</label>
          <div class="v3d-peel" role="group" aria-label="Peel muscle layers">
            <label for="mus-peel">Peel</label>
            <button class="peel-step" type="button" data-peel="-1" aria-label="Put back one layer" disabled>‹</button>
            <input type="range" id="mus-peel" min="0" max="3" step="1" value="0" aria-valuetext="${PEEL[0]}">
            <button class="peel-step" type="button" data-peel="1" aria-label="Peel off one more layer">›</button>
            <output id="mus-peel-out" for="mus-peel">${PEEL[0]}</output>
          </div>
          <label><input type="checkbox" data-opt="clickhide"> Hide on click</label>
          <button class="chip" id="mus-showall" type="button" hidden>Show all</button>
          <label><input type="checkbox" data-opt="fade"> Fade others</label>`)}
        <div class="panel anat-card" id="mus-card"></div>
      </div>`;
    const figs = figures($("#mus-figs"));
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
    /* A group opens peeled to its shallowest muscle's layer: a deep group isn't hidden, a surface one isn't skinned. */
    S.peelGroup = (level) => { if (viewer) peelTo(viewer, level); };
    /* A new viewer picks up the toolbar as it stands. */
    const start3d = () => makeViewer($("#mus-3d"), { onPick, onHidden })
      .then((v) => whenLoaded(v, () => {
        v.setFade($("#mus-tools [data-opt='fade']").checked);
        v.setClickHides($("#mus-tools [data-opt='clickhide']").checked);
        peelTo(v, Number($("#mus-peel").value));
        showCurrent();
      }));
    const showCurrent = () => (S.region ? showRegion(regionById[S.region], figs)
      : S.group ? showGroup(groupById[S.group], figs) : showMuscle(byId[S.muscle], figs));
    bindFigures("mus", start3d, showCurrent);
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
      showMuscle(byId[id], figs);
    };
    const pickGroup = (id) => {
      S.group = id;
      S.region = null;
      press();
      showGroup(groupById[id], figs);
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
      showRegion(regionById[id], figs);
    };
    $("#mus-card").addEventListener("click", (e) => {
      if (!S.region) return;
      const ts = e.target.closest("[data-tstep]"), ta = e.target.closest("[data-tall]");
      if (ts || ta) {
        if (ts) S.tstep = Number(ts.dataset.tstep);
        else Atlas.store.set("tourAll", !tourAll());
        showRegion(regionById[S.region], figs);
        const card = $("#mus-card");
        if (card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: "start" });
        return;
      }
      /* A muscle picked inside the region card is shown in place; the region stays open. */
      const m = e.target.closest("[data-rmus]");
      if (m) {
        S.rmus = m.dataset.rmus === S.rmus ? null : m.dataset.rmus || null;
        Atlas.setHash(Atlas.hashFor("anatomy", { region: S.region, move: S.move, muscle: S.rmus }));
        showRegion(regionById[S.region], figs);
        return;
      }
      const b = e.target.closest("[data-rmove]");
      if (!b) return;
      S.move = b.dataset.rmove === S.move ? null : b.dataset.rmove || null;
      Atlas.setHash(Atlas.hashFor("anatomy", { region: S.region, move: S.move }));
      S.rmus = null;
      showRegion(regionById[S.region], figs);
      /* On a narrow screen the card sits under the body: bring the lit muscles back into view. */
      const fig = $("#anat-body .anat-figcol");
      if (fig.getBoundingClientRect().bottom < 120) fig.scrollIntoView({ behavior: "smooth", block: "start" });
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

  /*
   * Muscles' lines of pull, and the points and channels over them, on the 2D figures they are
   * drawn on; an empty list clears them. A group can have members on both figures.
   */
  function drawFigures(ms, figs) {
    const pts = [...new Set(ms.flatMap(pointsOver))];
    const chs = [...new Set(pts.map((id) => Atlas.POINTS[id].ch).filter(Boolean))];
    figs.forEach((f) => {
      f.clearOverlay();
      const here = ms.filter((m) => m.v === f.view), on = here.length > 0;
      f.host.classList.toggle("fig-dim", ms.length > 0 && !on);
      f.showChannels(new Set(on ? chs : []));
      f.highlight(on ? chs : [], on ? pts : []);
      f.filterPoints((p) => on && pts.includes(p.id));
      if (on) drawLines(f, here); else f.zoomTo(Atlas.REGIONS.full);
    });
    return { pts, chs };
  }

  /**
   * A muscle's facts from the book, shared by the Anatomy card and the Connections card.
   * pic: show the muscle's picture from the 3D model (the Anatomy page leaves it off beside its own 3D view).
   */
  Atlas.muscleFacts = function (m, { pic = true } = {}) {
    const g = Atlas.MUSCLE_GUIDE[m.id], rs = regionsOf[m.id] || [];
    const plates = fromPlates([m.plate, ...(RELATED_PLATES[m.id] || [])], false);
    const img = pic && Atlas.MUSCLE_THUMBS.has(m.id)
      ? `<button class="pic-btn" type="button" data-muscle="${m.id}" title="Open it on the 3D body"><img src="models/thumbs/${m.id}.webp" alt="${esc(m.n)} highlighted on the 3D body" width="132" height="132" loading="lazy"></button>` : "";
    const tiles = [["Origin", m.o], ["Insertion", m.i], ["Action", m.a]].filter(([, v]) => v).map(([k, v]) => [k, esc(v), "", true]);
    return `<div class="card-top"><span class="eyebrow">${esc(m.group || m.region)}</span>${examTag(m)}</div>
      <h3 class="lens-muscle">${esc(m.n)}</h3>
      <p class="card-sub">Netter plate ${esc(m.plate)}</p>
      ${g || img ? `<div class="glance"><div class="glance-in${img ? "" : " no-pic"}">${g ? `<p class="guide-does">${esc(g.does)}</p>` : "<span></span>"}${img ? `<div class="glance-pic">${img}</div>` : ""}</div></div>` : ""}
      ${tiles.length ? (m.exam ? (h) => Atlas.testCard("m:" + m.id, h) : (h) => h)(Atlas.glance(tiles)) : ""}
      ${!m.o && !m.i ? `<p class="muted" style="margin:0">The book names this muscle without giving its attachments.</p>` : ""}
      ${m.chart ? `<div class="note-box">${Atlas.badge("exam", "Exam chart")} ${esc(m.chart)}</div>` : ""}
      ${m.note ? `<div class="note-box">${esc(m.note)}</div>` : ""}
      <div class="folds">
        ${g ? Atlas.fold("m-find", "How to find it", `<p>${esc(g.find)}</p>`) : ""}
        ${g ? Atlas.fold("m-tight", `When it's tight or weak ${GEN_ANAT}`, `<p>${esc(g.tight)}</p>`) : ""}
        ${g && g.course.length ? Atlas.fold("m-course", `In the course <span class="fold-sum">${g.course.length} note${g.course.length > 1 ? "s" : ""}</span>`,
          `<ul class="guide-course">${g.course.map((c) => `<li>${esc(c.t)} <span class="src">${esc(c.ref)}</span></li>`).join("")}</ul>`) : ""}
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
    const d3 = S.dim === "3d", fn = Atlas.footnotes();
    const box = mv ? `<div class="move-box" aria-live="polite">
        <p><b>${esc(mv.n)}</b> <span class="muted">(${esc(mv.term)})</span></p>
        ${Atlas.testCard(`mv:${r.id}:${mv.id}`, `<div class="oia"><span class="eyebrow">${d3 ? '<span class="swatch prime"></span>' : ""}Main movers</span><div class="chips">${Atlas.ans(mv.prime.map(chip).join(""), "Main movers")}</div></div>`)}
        ${mv.help.length ? `<div class="oia"><span class="eyebrow">${d3 ? '<span class="swatch help"></span>' : ""}Helpers</span><div class="chips">${mv.help.map(chip).join("")}</div></div>` : ""}
        ${inMove ? regionMuscle(r, mid) : ""}
        <p class="muted" style="margin:6px 0 0">${d3 ? `Main movers are bright orange on the 3D body and helpers pale, with the other muscles faded${mv.help.some((id) => (Atlas.MUSCLE_LAYERS[id] ?? 0) < Math.min(...mv.prime.map((p) => Atlas.MUSCLE_LAYERS[p] ?? 0))) ? "; helpers that lie over the main movers are peeled away" : ""}.` : "Their lines of pull are drawn on the figures."} Main movers follow ${r.plates.includes("3-24") ? "the book's summary of upper limb muscles (plate 3-24)" : r.plates.includes("3-32") ? "the book's summary of lower limb muscles (plate 3-32)" : "each muscle's action in the book"}; helpers come from each muscle's own action.</p>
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
      `${r.cautions.length ? `<div class="caution"><b>Cautions</b><ul class="card-list">${r.cautions.map((c) => `<li>${esc(c.t)}${fn.cite(c.ref)}</li>`).join("")}</ul></div>` : ""}
      <h4 class="card-h">In the course</h4><ul class="card-list">${r.course.map((c) => `<li>${esc(c.t)}${fn.cite(c.ref)}</li>`).join("")}</ul>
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
    const m = byId[id], g = Atlas.MUSCLE_GUIDE[id];
    return `<div class="rmus-box" aria-live="polite">
      <div class="card-top"><b>${esc(m.n)}</b>${examTag(m)}</div>
      ${g ? `<p>${esc(g.does)}</p>` : ""}
      ${m.a ? `<div class="oia"><span class="eyebrow">Action</span><p>${esc(m.a)}</p></div>` : ""}
      ${g ? `<div class="oia"><span class="eyebrow">How to find it</span><p>${esc(g.find)}</p></div>` : ""}
      <div class="chips"><button class="chip" data-muscle="${id}">Open full card</button><button class="chip" data-rmus="">Show the whole ${esc(r.n.toLowerCase())}</button></div>
    </div>`;
  }
  function showRegion(r, figs) {
    const mv = S.move && r.moves.find((x) => x.id === S.move);
    const mid = S.rmus && byId[S.rmus] ? S.rmus : null;
    if (mid) {
      const m = byId[mid], v = viewer;
      if (S.dim === "3d" && v) v.loaded.then((ok) => { if (!ok) return; S.peelGroup(Atlas.MUSCLE_LAYERS[mid] ?? 0); v.setGhost(false); v.focusMuscle(mid, { side: m.v }); });
      drawFigures(m.v ? [m] : [], figs);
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
    if (S.dim === "3d" && v) v.loaded.then((ok) => { if (!ok) return; S.peelGroup(layer); v.setGhost(Boolean(mv)); v.focusMuscles(lit, { side, help, attach: false, reveal: Boolean(mv) }); });
    drawFigures(all.map((id) => byId[id]).filter((m) => m.v), figs);
    $("#mus-card").innerHTML = regionFacts(r, mv, null);
  }

  function showMuscle(m, figs) {
    const v = viewer;
    if (S.dim === "3d" && v) v.loaded.then((ok) => { if (ok) { v.setGhost(false); v.focusMuscle(m.id, { side: m.v }); } });
    const { pts, chs } = drawFigures([m], figs);
    const kata = kataFor(pts), moves = movesFor(m);
    $("#mus-card").innerHTML = `
      ${Atlas.muscleFacts(m, { pic: S.dim !== "3d" })}
      ${S.dim === "3d" ? pull3d(m)
        : m.v ? `<p class="muted pull-why">A muscle pulls its insertion (I) toward its origin (O). The band on the ${m.v} figure shows that line of pull.</p>`
        : `<p class="muted pull-why">Not drawn on the figure: it is internal or too small to place.</p>`}
      ${onBody({ moves, chs, pts, kata })}`;
  }

  /** The movements, channels, points and kata steps over a muscle or group, as one row of links. */
  function onBody({ moves = [], chs, pts, kata }) {
    const rows = Atlas.linkRows([
      ["Movement", moves.map(([, id, t]) => `<button class="chip" data-move="${id}">${t}</button>`).join("")],
      ["Channels", chs.map((c) => `<span class="chip" style="color:${Atlas.elColor(c)}"><span class="dot"></span>${esc(Atlas.CHANNELS[c].name)}</span>`).join("")],
      ["Points", pts.map((id) => Atlas.ptLink(id)).join("")],
      ["Kata", kata.map(kataChip).join("")],
    ]);
    return rows ? `<h4 class="card-h">On the body</h4>${rows}
      ${pts.length ? `<p class="muted" style="font-size:12.5px;margin:8px 0 0">The points and kata steps come from approximate landmark positions.</p>` : ""}` : "";
  }


  /** A muscle group's location, actions and members, in the card beside the figures. */
  function groupFacts(g) {
    const chip = (id) => `<button class="chip" data-muscle="${id}">${esc(byId[id].n)}${inPool(byId[id]) ? "" : ' <span class="muted">(Everything)</span>'}</button>`;
    return `<div class="card-top"><span class="eyebrow">Muscle group</span>${g.exam ? '<span class="exam-tag" title="On the Chuden exam list, Handbook 4.55-4.61">Exam</span>' : ""}</div>
      <h3 class="lens-muscle">${esc(g.n)}</h3>
      <p class="card-sub">${esc(g.ref)} · Netter plate ${g.plates.map(esc).join(", ")}</p>
      ${Atlas.glance([["Where it is", esc(g.loc), "", true], ["What it does", esc(g.act), "", true]])}
      ${g.note ? `<div class="note-box">${esc(g.note)}</div>` : ""}
      <h4 class="card-h">Its muscles</h4><div class="linked">${g.members.map(chip).join("")}</div>`;
  }
  function showGroup(g, figs) {
    const ms = g.members.map((id) => byId[id]);
    const sides = ms.map((m) => m.v).filter(Boolean);
    const side = sides.filter((v) => v === "back").length > sides.length / 2 ? "back" : "front";
    const v = viewer;
    const layer = Math.min(...g.members.map((id) => Atlas.MUSCLE_LAYERS[id] ?? 0));
    if (S.dim === "3d" && v) v.loaded.then((ok) => { if (!ok) return; S.peelGroup(layer); v.setGhost(false); v.focusMuscles(g.members, { side }); });
    const { pts, chs } = drawFigures(ms.filter((m) => m.v), figs);
    const kata = kataFor(pts);
    $("#mus-card").innerHTML = `
      ${groupFacts(g)}
      <p class="muted pull-why">${S.dim === "3d" ? "All of its muscles are highlighted in orange on the 3D body, with their origins and insertions on the bone." : "Each muscle's line of pull is drawn on the figure it is seen from."} Pick one of its muscles to see it alone.</p>
      ${onBody({ chs, pts, kata })}
      ${fromPlates(g.plates)}`;
  }

  /* What the 3D view shows for a muscle, read from the model's muscle map once it has loaded. */
  function pull3d(m) {
    const map = viewer && viewer.map && viewer.map[m.id];
    if (viewer && viewer.map && !map) return `<p class="muted pull-why">This muscle isn't in the 3D model; switch to 2D for its line of pull.</p>`;
    const ends = map ? [map.o.length ? '<span class="v3d-key o">origin</span>' : "", map.i.length ? '<span class="v3d-key i">insertion</span>' : ""].filter(Boolean) : [];
    return `<p class="muted pull-why">Highlighted in orange on the 3D body${ends.length ? `, with its ${ends.join(" and ")} on the bone` : ""}. A muscle pulls its insertion toward its origin.</p>`;
  }

  /* ---------- Bones and joints ---------- */
  /* The study guide leaves out the individual bones of the hands and feet (Handbook 4.54). */
  Atlas.boneOnExam = (name) => !NOT_ON_EXAM.has(name);
  /* Joints whose bones are described generally ("adjacent carpals", "rib"), listed on the cards they belong to. */
  const CARPAL_JOINTS = ["Intercarpal joints", "Midcarpal joint"];
  const SPINE_JOINTS = ["Intervertebral joints (vertebral bodies)"];
  const MORE_JOINTS = {
    "Cervical vertebrae (C3–C7)": SPINE_JOINTS, "Thoracic vertebrae (T1–T12)": SPINE_JOINTS, "Lumbar vertebrae (L1–L5)": SPINE_JOINTS,
    "Sternum": ["First sternocostal joint"], "Ribs (12 pairs)": ["First sternocostal joint", "Costochondral joints", "Interchondral joints"],
    ...Object.fromEntries(["Scaphoid", "Lunate", "Triquetrum", "Pisiform", "Trapezium", "Trapezoid", "Capitate", "Hamate"].map((b) => [b, CARPAL_JOINTS])),
    "Metacarpals (1–5)": ["Metacarpophalangeal (MCP) joints"], "Phalanges of the hand": ["Metacarpophalangeal (MCP) joints"],
    "Metatarsals (1–5)": ["Tarsometatarsal joints", "Intermetatarsal joints"],
    "Cuneiforms (medial, intermediate, lateral)": ["Tarsometatarsal joints"], "Cuboid": ["Tarsometatarsal joints"],
  };
  /* The joints a bone card lists: those naming the bone's first word among their bones, plus MORE_JOINTS. */
  const jointsOf = (name) => {
    const key = name.split(/[ (]/)[0].toLowerCase();
    const more = MORE_JOINTS[name] || [];
    return Atlas.JOINTS.filter((j) => more.includes(j.name) || (j.bones || []).some((x) => x.toLowerCase().includes(key)));
  };
  /* The bone card a joint opens on: the first on the exam that lists it, else the first that does. */
  const jointHome = (joint) => {
    const homes = Atlas.BONES.filter((b) => jointsOf(b.name).some((j) => j.name === joint));
    return (homes.find((b) => Atlas.boneOnExam(b.name)) || homes[0]).name;
  };
  const NOT_ON_EXAM = new Set(["Scaphoid", "Lunate", "Triquetrum", "Pisiform", "Trapezium", "Trapezoid", "Capitate", "Hamate",
    "Sesamoid bones of the hand", "Talus", "Calcaneus", "Navicular", "Cuboid", "Cuneiforms (medial, intermediate, lateral)",
    "Sesamoid bones of the foot"]);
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
    S.dim = Atlas.dim("anatomy");
    /* Hiding the dots lets you find a landmark on the bare bone first; one picked from the card still shows. */
    let marks = Atlas.store.get("anatMarks", true);
    $("#anat-body").innerHTML = `
      <div class="anat-grid">
        <div class="rail panel">
          <button class="chip" id="palp-btn" type="button" aria-pressed="false">Palpable landmarks (Handbook 4.64)</button>
          <p class="muted anat-count">${Atlas.examOnly()
            ? `${Atlas.BONES.length - NOT_ON_EXAM.size} bones. The exam leaves out the individual carpals, tarsals and sesamoids (Handbook 4.54).`
            : `All ${Atlas.BONES.length} bones, including the carpals, tarsals and sesamoids the exam leaves out (Handbook 4.54).`}</p>
          <div id="bone-items" class="anat-list">${BONE_REGIONS.map(([label, regs]) => {
            const bs = Atlas.BONES.filter((b) => regs.includes(b.region) && !(Atlas.examOnly() && NOT_ON_EXAM.has(b.name)));
            return bs.length ? `<h4>${label}</h4>${bs.map((b) => `<button data-bone="${esc(b.name)}">${esc(b.name)}</button>`).join("")}` : "";
          }).join("")}</div>
        </div>
        ${figColumn("bone", `
          <label><input type="checkbox" data-layer="muscles"> Muscles</label>
          <label><input type="checkbox" data-layer="joints"> Ligaments</label>`,
          `<label class="v3d-opt"><input type="checkbox" id="bone-marks" ${marks ? "checked" : ""}> Landmarks</label>`)}
        <div class="panel anat-card" id="bone-card"></div>
      </div>`;
    const figs = figures($("#bone-figs"));
    /* What is on show, so a switch between 3D and 2D redraws it: palp, a bone, a landmark or a joint. */
    let sel = { kind: "palp" };
    /* Labels sit on the side of each dot away from the group's center, so pairs like the condyles don't collide. */
    const mark = (ids) => figs.forEach((f) => {
      f.clearOverlay(); f.showChannels(new Set()); f.filterPoints(() => false); f.host.classList.remove("fig-dim");
      const cx = ids.length ? mean(ids.map(at))[0] : CX;
      ids.forEach((id) => {
        const [x, y] = at(id), lm = Atlas.LANDMARKS[id], left = x <= cx;
        const g = el("g", { class: "lm" + (lm.palp ? " palp" : "") }, f.overlay);
        el("circle", { cx: x, cy: y, r: 4.5 }, g);
        el("text", { x: x + (left ? -8 : 8), y: y + 3, "text-anchor": left ? "end" : "start" }, g).textContent = lm.n;
      });
    });
    const zoom2d = (ids) => {
      if (!ids.length) { figs.forEach((f) => f.zoomTo(Atlas.REGIONS.full)); return; }
      const pts = ids.map(at), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), pad = 50;
      figs.forEach((f) => f.zoomTo([Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + 2 * pad, Math.max(...ys) - Math.min(...ys) + 2 * pad]));
    };
    const palpIds = Object.keys(Atlas.LANDMARKS).filter((k) => Atlas.LANDMARKS[k].palp);
    const boneIds = (name) => Object.keys(Atlas.LANDMARKS).filter((k) => Atlas.LANDMARKS[k].b === name);
    function draw() {
      const side = sel.side || "L";
      const shown = (ids) => (marks || sel.kind === "lm" ? ids : []);
      if (S.dim === "2d") {
        const ids = sel.kind === "palp" ? palpIds : sel.kind === "bone" ? boneIds(sel.name) : sel.kind === "lm" ? [sel.id] : [];
        mark(shown(ids));
        if (sel.kind === "palp") zoom2d([]); else if (sel.kind === "bone") zoom2d(ids);
        return;
      }
      const v = viewer;
      if (!v) return;
      let spec;
      if (sel.kind === "palp") spec = { spots: shown(landmarks3d(palpIds).spots) };
      else if (sel.kind === "bone") {
        const { spots, view } = landmarks3d(boneIds(sel.name));
        spec = { pieces: Atlas.BONE3D[sel.name], spots: shown(spots), both: true, side, view };
      } else if (sel.kind === "lm") {
        const { spots, pieces, view } = landmarks3d([sel.id]);
        /* Every landmark the panel lists sits on a listed bone; soft tissue (fascia, retinacula) never appears here. */
        spec = { pieces: pieces.length ? pieces : Atlas.BONE3D[Atlas.LANDMARKS[sel.id].b], spots, side, view };
      } else {
        const j = Atlas.JOINT3D[sel.name], view = BACK_JOINTS.test(sel.name) ? "back" : "front";
        /* A joint shows its ligaments; the cranial sutures and others with none in the model light their bones. */
        spec = { pieces: j.parts.length ? j.parts : j.bones, side, view };
      }
      v.loaded.then((ok) => { if (!ok) return; v.focusAnatomy(spec); if (sel.kind === "palp") v.view("front"); });
    }
    const start3d = () => makeViewer($("#bone-3d"), { onBone: pickPiece })
      .then((v) => whenLoaded(v, () => { v.setGhost(true); v.setLayer("muscles", false); draw(); }));
    bindFigures("bone", start3d, draw);
    $("#bone-marks").addEventListener("change", (e) => {
      marks = e.target.checked;
      Atlas.store.set("anatMarks", marks);
      draw();
    });

    const setPressed = (key) => {
      $("#palp-btn").setAttribute("aria-pressed", String(key === "palp"));
      $("#bone-items").querySelectorAll("[data-bone]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.bone === key)));
    };
    function showPalp() {
      setPressed("palp");
      sel = { kind: "palp" };
      draw();
      $("#bone-card").innerHTML = `<span class="eyebrow">Handbook 4.64</span><h3 class="lens-muscle">Palpable landmarks</h3>
        <p style="margin:0">The bony landmarks the handbook expects you to find by touch. Pick one to see what attaches to it.</p>
        <div class="anat-list">${palpIds.map((k) => `<button data-lm="${k}">${esc(Atlas.LANDMARKS[k].n)}</button>`).join("")}</div>
        <div id="lm-out"></div>`;
    }
    function showBone(name, side = "L") {
      setPressed(name);
      sel = { kind: "bone", name, side };
      draw();
      const b = Atlas.BONES.find((x) => x.name === name);
      const ids = boneIds(name);
      const joints = jointsOf(name);
      const attach = Atlas.MUSCLES.filter((m) => m.v && [...m.ol, ...m.il].some((id) => Atlas.LANDMARKS[id].b === name) && inPool(m));
      const shared = Atlas.BONE3D[name].includes("Hip bone.l") && name !== "Coxal (hip) bone";
      $("#bone-card").innerHTML = `
        <span class="eyebrow">${esc(b.region)}</span><h3 class="lens-muscle">${esc(b.name)}</h3><p class="card-sub">Netter plate ${esc(b.plate)}</p>
        ${b.notes ? `<div class="card-prose" style="margin-top:10px"><p>${esc(b.notes)}</p></div>` : ""}
        ${shared ? `<p class="muted" style="margin:0">The 3D model's hip bone is one piece, so the whole hip bone lights; the dots mark this part.</p>` : ""}
        ${!Atlas.BONE3D[name].length ? `<p class="muted" style="margin:0">Not in the 3D model.</p>` : ""}
        ${(b.landmarks || []).length ? `<h4 class="card-h">Its landmarks</h4><div class="linked">${b.landmarks.map((l) => `<span class="chip">${esc(l)}</span>`).join("")}</div>` : ""}
        ${ids.length ? `<h4 class="card-h">Find on the body</h4><div class="linked">${ids.map((k) => `<button class="chip" data-lm="${k}">${esc(Atlas.LANDMARKS[k].n)}</button>`).join("")}</div><div id="lm-out"></div>` : ""}
        ${attach.length ? `<h4 class="card-h">Muscles that attach here${Atlas.examOnly() ? " (exam list)" : ""}</h4><div class="linked">${attach.map(muscleChip).join("")}</div>` : ""}
        ${joints.length ? `<h4 class="card-h">Joints</h4>${joints.map(jointCard).join("")}` : ""}
        ${fromPlates([b.plate, ...(RELATED_PLATES[name] || []), ...joints.map((j) => j.plate)])}`;
    }
    /* A click on the 3D skeleton picks that bone, on the side clicked. Teeth and cartilages have no entry. */
    function pickPiece(piece) {
      const left = piece.replace(/\.r$/, ".l");
      const name = Object.keys(Atlas.BONE3D).find((k) => Atlas.BONE3D[k].includes(left));
      if (!name) return;
      showBone(name, piece.endsWith(".r") ? "R" : "L");
      Atlas.setHash("bone-" + encodeURIComponent(name));
      const b = $("#bone-items").querySelector(`[data-bone="${CSS.escape(name)}"]`);
      if (b) b.scrollIntoView({ block: "nearest" });
    }
    /* What you pick here is a step for the Back button: the palpable list is the tab itself. */
    $("#palp-btn").addEventListener("click", () => { showPalp(); Atlas.setHash("anatomy"); });
    $("#bone-items").addEventListener("click", (e) => {
      const b = e.target.closest("[data-bone]");
      if (b) { showBone(b.dataset.bone); Atlas.setHash("bone-" + encodeURIComponent(b.dataset.bone)); }
    });
    /* Joints show on the 3D body only, so picking one in 2D switches the tab to 3D. */
    function showJoint(name) {
      sel = { kind: "joint", name, side: sel.side };
      const card = $("#bone-card").querySelector(`[data-joint="${CSS.escape(name)}"]`);
      if (card) card.closest(".joint").scrollIntoView({ block: "nearest" });
      if (S.dim === "2d") $("#bone-dim [data-dim='3d']").click(); else draw();
    }
    function selectLandmark(id) {
      $("#bone-card").querySelectorAll("[data-lm]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.lm === id)));
      const ms = Atlas.MUSCLES.filter((m) => m.v && [...m.ol, ...m.il].includes(id));
      const note = Atlas.LANDMARKS[id].note;
      $("#lm-out").innerHTML = `${Atlas.inDeck("lm:" + id) ? Atlas.deckTestCard("lm:" + id) : note ? `<div class="note-box">${esc(note)}</div>` : ""}<h4 class="card-h">Attaches here</h4>${ms.length ? `<div class="linked">${ms.map(muscleChip).join("")}</div>` : `<p class="muted" style="margin:0">No muscle in this atlas is placed on it.</p>`}`;
      sel = { kind: "lm", id, side: sel.side };
      draw();
    }
    $("#bone-card").addEventListener("click", (e) => {
      const jb = e.target.closest("[data-joint]");
      if (jb) { showJoint(jb.dataset.joint); Atlas.setHash("joint-" + encodeURIComponent(jb.dataset.joint)); return; }
      const b = e.target.closest("[data-lm]");
      if (b) { selectLandmark(b.dataset.lm); Atlas.setHash("lm-" + b.dataset.lm); }
    });
    /* A deep link (Atlas.anatomyGo) names what to open; otherwise start on the palpable landmarks. */
    const open = (go) => {
      showBone(go.bone);
      if (go.lm) selectLandmark(go.lm);
      else if (go.joint) showJoint(go.joint);
    };
    S.reselect = (go) => { open(go); return true; };
    const go = S.pending;
    S.pending = null;
    if (go) open(go); else showPalp();
    const picked = $("#bone-items [aria-pressed='true']");
    if (picked) picked.scrollIntoView({ block: "nearest" });
  }

  function jointCard(j) {
    const exam = /knee \(tibiofemoral\)/i.test(j.name);
    const tiles = [
      ...((j.movements || []).length ? [["Moves", esc(j.movements.join(", ")), "", true]] : []),
      ...((j.ligaments || []).length ? [["Ligaments and structures", esc(j.ligaments.join(", ")), "", true]] : []),
    ];
    return `<div class="joint">
      <div class="card-top"><b>${esc(j.name)}</b>${exam ? `<span class="exam-tag" title="Handbook 4.54">Exam: knee structure</span>` : ""}</div>
      <p class="card-sub">${esc(j.type || "")} · plate ${esc(j.plate)}</p>
      ${tiles.length ? Atlas.glance(tiles) : ""}
      ${j.notes ? `<p class="muted" style="margin:8px 0 0">${esc(j.notes)}</p>` : ""}
      <div style="margin-top:8px"><button class="chip" data-joint="${esc(j.name)}">Show on the 3D body</button></div>
    </div>`;
  }

  /* ---------- Quiz ---------- */
  const Q = { mode: "name", right: 0, total: 0, q: null, figs: [] };
  function quiz() {
    S.dim = Atlas.dim("anatomy");
    $("#anat-body").innerHTML = `
      <div class="anat-quiz-grid">
      <div class="panel anat-quiz">
        <div class="card-top">
          <div class="seg" id="aq-mode" role="group" aria-label="Quiz type">
            <button data-q="name" aria-pressed="${Q.mode === "name"}">Name the muscle</button><button data-q="action" aria-pressed="${Q.mode === "action"}">Pick the action</button>
          </div>
          <span class="muted" id="aq-score">${Q.right} of ${Q.total}</span>
        </div>
        <div id="aq"></div>
      </div>
      ${figColumn("aq", "")}
      </div>`;
    Q.figs = figures($("#aq-figs"));
    /* quiet: hovering must not name the muscle the question is about. */
    bindFigures("aq", () => makeViewer($("#aq-3d"), { quiet: true })
      .then((v) => whenLoaded(v, () => { v.setFade(true); showQ(); })), showQ);
    $("#aq-mode").addEventListener("click", (e) => {
      const b = e.target.closest("[data-q]"); if (!b) return;
      Q.mode = b.dataset.q; Q.right = Q.total = 0;
      $("#aq-mode").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      next();
    });
    $("#aq").addEventListener("click", (e) => {
      const b = e.target.closest("[data-opt]");
      if (b && !Q.q.done) answer(Number(b.dataset.opt));
      if (e.target.closest("#aq-next")) next();
      if (e.target.closest("#aq-hint")) { Q.q.shown = true; showQ(); }
    });
    next();
  }
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* Hide the muscle's own name inside its clues, such as "psoas major tendon" in iliacus. */
  const mask = (text, m) => esc(text).replace(new RegExp(m.n.split(/[ ,()]+/).filter((w) => w.length > 3).join("|") || "^$", "gi"), "▢▢▢");
  function next() {
    const pool = Atlas.MUSCLES.filter((m) => inPool(m) && m.o && m.i && m.a);
    const m = pool[Math.floor(Math.random() * pool.length)];
    const same = pool.filter((x) => x !== m && x.region === m.region && (Q.mode === "name" || x.a !== m.a));
    /* In action mode, muscles that share an action (infraspinatus, teres minor) would give duplicate choices. */
    const used = new Set([m.a]);
    const others = shuffle(same.length >= 3 ? same : pool.filter((x) => x !== m))
      .filter((x) => Q.mode === "name" || (!used.has(x.a) && used.add(x.a))).slice(0, 3);
    const opts = shuffle([m, ...others]);
    /* Naming the muscle from its picture would be too easy, so that mode keeps it hidden until asked. */
    Q.q = { m, opts, done: false, shown: Q.mode === "action" };
    $("#aq").innerHTML = Q.mode === "name"
      ? `<p class="aq-prompt">Which muscle is this?</p>
         <div class="oia"><span class="eyebrow">Origin</span><p>${mask(m.o, m)}</p></div>
         <div class="oia"><span class="eyebrow">Insertion</span><p>${mask(m.i, m)}</p></div>
         <div class="oia"><span class="eyebrow">Action</span><p>${mask(m.a, m)}</p></div>
         <div class="aq-opts">${opts.map((o, k) => `<button class="btn ghost" data-opt="${k}">${esc(o.n)}</button>`).join("")}</div>
         <div><button class="chip" id="aq-hint" type="button">Show on the body</button></div>`
      : `<p class="aq-prompt">What does <b>${esc(m.n)}</b> do?</p>
         <p class="muted" style="margin:0">Origin: ${esc(m.o)}. Insertion: ${esc(m.i)}.</p>
         <div class="aq-opts">${opts.map((o, k) => `<button class="btn ghost" data-opt="${k}">${esc(o.a)}</button>`).join("")}</div>`;
    $("#aq").insertAdjacentHTML("beforeend", `<p class="muted aq-where" id="aq-where"></p>`);
    showQ();
  }
  /* The figure beside the question: blank until the muscle is shown, then the muscle and its attachments. */
  function showQ() {
    const q = Q.q;
    if (!q) return;
    const m = q.shown ? q.m : null, hint = $("#aq-hint"), where = $("#aq-where");
    if (hint) hint.hidden = q.shown;
    if (S.dim === "2d") {
      drawFigures(m ? [m] : [], Q.figs);
      where.textContent = m && !m.v ? "This muscle isn't drawn on the 2D figure; switch to 3D." : "";
      return;
    }
    const v = viewer;
    if (!v) return;
    v.loaded.then((ok) => {
      if (!ok || Q.q !== q) return;
      v.focusMuscle(m ? m.id : null, { side: m && m.v });
      if (!m) v.view("front");
      where.textContent = m && !v.map[m.id] ? "This muscle isn't in the 3D model; switch to 2D." : m ? "Orange: the muscle. Red: origin. Blue: insertion." : "";
    });
  }
  function answer(k) {
    const { m, opts } = Q.q, ok = opts[k] === m;
    Q.q.done = true; Q.total++; if (ok) Q.right++;
    Q.q.shown = true;
    showQ();
    $("#aq-score").textContent = `${Q.right} of ${Q.total}`;
    $("#aq").querySelectorAll("[data-opt]").forEach((b) => {
      const o = opts[Number(b.dataset.opt)];
      b.classList.toggle("ok", o === m); b.classList.toggle("no", Number(b.dataset.opt) === k && !ok); b.disabled = true;
    });
    $("#aq").insertAdjacentHTML("beforeend", `
      <p class="aq-result ${ok ? "good" : "bad"}">${ok ? "Correct." : `Not quite. It's ${esc(m.n)}.`} <span class="muted">Netter plate ${esc(m.plate)}</span></p>
      <div class="chips">${muscleChip(m)}<button class="btn" id="aq-next" type="button">Next question</button></div>`);
  }

  /* Muscle chips anywhere open the explorer; movement chips open Body Terms at that card. */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-muscle]");
    if (b) { e.preventDefault(); Atlas.go("anatomy", b.dataset.muscle); return; }
    const rg = e.target.closest("[data-region]");
    if (rg) { e.preventDefault(); Atlas.go("anatomy", { region: rg.dataset.region }); return; }
    const mv = e.target.closest("[data-move]");
    if (mv) {
      Atlas.go("terms");
      const card = document.querySelector(`.move[data-m="${mv.dataset.move}"]`);
      if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
})();
