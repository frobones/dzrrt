/*
 * The Anatomy tab's Organs and Knee panels: a list of parts by group beside the 3D body, and the
 * picked part's card. Click a part, or pick it from the list. "Hide the names" is a self-test:
 * click a part, or ask for one, say what it is, then check. It saves no progress.
 * KINDS says what each panel lists, what its card shows and how its body is drawn; anatomy.js
 * opens a panel and lends it the page's figure column and viewer.
 */
window.Atlas = window.Atlas || {};

(function () {
  const esc = (s) => Atlas.esc(s);
  const pieceOf = (mesh) => mesh.userData.name ?? mesh.name;
  const eachMesh = (group, fn) => group.traverse((o) => { if (o.isMesh) fn(o); });
  /* A material like the viewer's bones, changed as given. */
  function tint(v, color, opts = {}) {
    const m = v.mats.bones.clone();
    m.color.set(color);
    return Object.assign(m, opts);
  }
  const seeThrough = (opacity) => ({ transparent: true, opacity, depthWrite: false, needsUpdate: true });
  const swatch = (g) => `<span class="sw-swatch" style="background:#${g.color.toString(16).padStart(6, "0")}"></span>`;
  const tagged = (g, text) => `<span class="part-tag">${swatch(g)}${esc(text)}</span>`;

  const LONG = new Set(["femur", "tibia", "fibula"]);

  /*
   * One panel each. items and groups: what it lists (an item's sys is its group). layers: the
   * model files. head: the group's name over a picked part. tiles and foot: its card. draw(v):
   * once loaded, returns { paint(S), turn(side) }. stages: steps that peel it, when it has them.
   */
  const KINDS = {
    organ: {
      items: Atlas.ORGAN_LIST, groups: Atlas.ORGAN_SYSTEMS, layers: ["bones", "organs"], label: "Organs", one: "organ",
      count: `${Atlas.ORGAN_LIST.length} major organs, by body system`, say: "its name, where it sits and its system",
      title: "The major organs",
      intro: `<p>The exam asks three things about each: its name, where it sits and its system (Handbook 4.54). Pick one from the list, or click it on the body.</p>
        <p class="muted">The 3D body is male, so it has no uterus or ovaries.</p><div class="chips"><a class="chip" href="#or-regions">Read where they sit</a></div>`,
      tiles: (o, G) => [["System", tagged(G[o.sys], [o.sys, o.also].filter(Boolean).map((k) => G[k].n).join("; also ")), "", true], ["Where it sits", esc(o.where), "", true]],
      more: (o) => `<a class="chip" href="#or-${o.sec}">Read more</a>`,
      /* The bones are see-through, to place the organs by. With one picked, the other organs are too. */
      draw(v, K) {
        const ghost = tint(v, 0xe9e1cf, seeThrough(0.2));
        Object.assign(v.mats.bones, seeThrough(0.22));
        eachMesh(v.groups.organs, (m) => { m.visible = Boolean(K.ofPiece(pieceOf(m))); });
        const shown = v.meshesNamed(v.groups.organs, new Set(K.items.flatMap((o) => o.parts)));
        return {
          paint(S) {
            shown.forEach((m) => {
              const o = K.ofPiece(pieceOf(m));
              m.material = !S.item ? v.mats["organ:" + o.sys] : o === S.item ? v.mats.focus : ghost;
            });
          },
          turn: (side) => v.frame(shown, side || "front"),
        };
      },
    },
    knee: {
      items: Atlas.KNEE_PARTS, groups: Atlas.KNEE_GROUPS, layers: ["knee"], label: "The knee", one: "part", stages: Atlas.KNEE_STAGES,
      count: `${Atlas.KNEE_PARTS.length} parts of the left knee`, say: "its name, what it attaches and what it does",
      title: "The structure of the knee",
      intro: `<p>The exam asks for the knee's cartilage, ligaments, tendons and bones (Handbook 4.54). Pick a part from the list, or click it. The buttons above the knee peel it from the outside in.</p>
        <p class="muted">This is a left knee. Netter also draws a posterior meniscofemoral ligament, from the back of the lateral meniscus to the medial condyle of the femur (plate 2-18), which the 3D model leaves out.</p>
        <div class="chips"><a class="chip" href="#${esc("joint-" + encodeURIComponent("Knee (tibiofemoral) joint"))}">The joint and its injuries</a></div>`,
      tiles: (o, G) => [["Kind", tagged(G[o.sys], o.kind || G[o.sys].one), o.aka ? `Also called: ${esc(o.aka)}` : "", true], ["Attaches", esc(o.joins), "", true], ["What it does", esc(o.does), o.note ? esc(o.note) : "", true]],
      more: () => "",
      /* Each stage hides what has been peeled away. Inside the joint the femur is see-through, since it hides the cruciates. */
      draw(v, K) {
        const mats = Object.fromEntries(Object.entries(K.groups).map(([k, g]) => [k, tint(v, g.color)]));
        const clearBone = tint(v, K.groups.bone.color, seeThrough(0.25)), clearCapsule = tint(v, K.groups.ligament.color, seeThrough(0.6));
        const all = v.meshesNamed(v.groups.knee, new Set(K.items.flatMap((o) => o.parts)));
        return {
          paint(S) {
            all.forEach((m) => {
              const o = K.ofPiece(pieceOf(m));
              m.visible = o.last >= S.stage;
              m.material = o === S.item ? v.mats.focus : o.id === "femur" && S.stage === 2 ? clearBone : o.id === "capsule" ? clearCapsule : mats[o.sys];
            });
          },
          /* Framed on the joint: the long bones run out of view. */
          turn: (side) => v.frame(all.filter((m) => m.visible && !LONG.has(K.ofPiece(pieceOf(m)).id)), side || [0.25, 0.1, 1], [], 0.1),
        };
      },
    },
  };
  for (const K of Object.values(KINDS)) {
    K.byId = (id) => K.items.find((o) => o.id === id) || null;
    K.ofPiece = (p) => K.items.find((o) => o.parts.includes(p));
    /* Kept while the panel is away: the part picked, the stage, and the self-test (told: its answer is showing; queue: parts still to ask). */
    K.S = { item: null, stage: 0, test: false, told: false, queue: [] };
  }

  /** Draw the organs over see-through bones in a loaded viewer, for Find it (find.js). */
  Atlas.organBody = (v) => KINDS.organ.draw(v, KINDS.organ);

  /**
   * Draw panel `kind` ("organ" or "knee") in page.body, starting on part `id` ("all" for none; undefined keeps the last).
   * page: the Anatomy tab's { body, figColumn, bindFigures, makeViewer, whenLoaded, revealFigure }.
   * Returns a function that opens another part without rebuilding the panel.
   */
  Atlas.partsPanel = function (kind, page, id) {
    const K = KINDS[kind], S = K.S;
    const $ = (q) => page.body.querySelector(q);
    let viewer = null, body = null;
    page.body.innerHTML = `<div class="anat-grid">
      <div class="rail panel">
        <p class="muted anat-count">${K.count}</p>
        <div class="anat-list" id="pt-items">${Object.entries(K.groups).map(([k, g]) => `<h4>${tagged(g, g.n)}</h4>${
          K.items.filter((o) => o.sys === k).map((o) => `<button type="button" data-part="${o.id}" aria-pressed="false">${esc(o.n)}</button>`).join("")}`).join("")}</div>
        <p class="muted" id="pt-hidden">The names are hidden while you test yourself.</p>
      </div>
      ${page.figColumn("pt", `${K.stages ? `<div class="seg" role="group" aria-label="Peel from the outside in">${K.stages.map((s, i) => `<button type="button" data-stage="${i}">${esc(s.n)}</button>`).join("")}</div>` : ""}
        <button class="chip" type="button" id="pt-test" aria-pressed="false">Hide the names</button>`)}
      <div class="panel anat-card" id="pt-card" aria-live="polite"></div>
    </div>`;

    function draw() {
      const o = S.item, ask = S.test && !S.told;
      $("#pt-test").setAttribute("aria-pressed", String(S.test));
      $("#pt-items").hidden = S.test;
      $("#pt-hidden").hidden = !S.test;
      page.body.querySelectorAll("[data-part]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.part === (o && o.id))));
      page.body.querySelectorAll("[data-stage]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.stage) === S.stage)));
      const next = `<button type="button" class="chip" data-next>${o ? `Another ${K.one}` : "Show me one"}</button>`;
      const head = (t) => `<span class="eyebrow">${S.test ? "Test yourself" : K.label}</span><h3 class="lens-muscle">${t}</h3>`;
      $("#pt-card").innerHTML = !o
        ? S.test
          ? `${head(`Name the ${K.one}`)}<p>Click one, or have one picked for you. Say ${K.say}, then check.</p><div class="chips">${next}</div>`
          : `${head(K.title)}${K.intro}`
        : ask
          ? `${head(`Which ${K.one} is this?`)}<p>Say ${K.say}.</p><div class="chips"><button type="button" class="chip" data-tell>Show the answer</button>${next}</div>`
          : `${head(esc(o.n))}${Atlas.glance(K.tiles(o, K.groups))}<p class="src">${esc(o.ref)}</p><div class="chips">${S.test ? next : K.more(o)}</div>`;
      if (body) { body.paint(S); viewer.render(); }
    }
    const turn = (side) => { if (body) body.turn(side); };
    /* Picking a part peels to the stage that shows it and turns to its side; clicking one on the body leaves the view alone. */
    function show(o, face = true) {
      S.item = o;
      S.told = false;
      if (o && K.stages && (face || o.last < S.stage)) S.stage = o.home;
      draw();
      if (o && o.v && face) turn(o.v);
    }
    /* Your own pick is a step for the Back button, except in a test, where the address would give the answer. */
    function pick(o, face) {
      /* Picking the same part again puts it back; in a test that would lose the question. */
      show(o === S.item && !S.test ? null : o, face);
      if (!S.test) Atlas.setHash(`${kind}-${S.item ? S.item.id : "all"}`);
    }
    function peel(stage) {
      S.stage = stage;
      if (S.item && S.item.last < stage) {
        S.item = null;
        Atlas.setHash(`${kind}-all`, true);
      }
      draw();
      turn(K.stages[stage].v);
    }
    /* A link names a part, so it ends a test. */
    const open = (want) => {
      S.test = false;
      show(K.byId(want));
      return true;
    };

    page.body.firstElementChild.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.part) { pick(K.byId(b.dataset.part)); page.revealFigure(); }
      else if (b.dataset.stage) peel(Number(b.dataset.stage));
      else if (b.id === "pt-test") { S.test = !S.test; show(null); Atlas.setHash(`${kind}-all`); }
      else if ("tell" in b.dataset) { S.told = true; draw(); }
      else if ("next" in b.dataset) {
        /* Each part comes up once, in random order, before any repeats. */
        if (!S.queue.length) S.queue = K.items.filter((o) => o !== S.item);
        show(S.queue.splice(Math.floor(Math.random() * S.queue.length), 1)[0]);
        page.revealFigure();
      }
    });
    if (id) open(id); else draw();

    page.bindFigures("pt", () => page.makeViewer($("#pt-3d"), {
      layers: K.layers,
      onPiece: (p) => pick(K.ofPiece(p), false),
      pieceName: (p) => (S.test ? "" : K.ofPiece(p).n),
    }).then((v) => page.whenLoaded(v, () => {
      viewer = v;
      body = K.draw(v, K);
      draw();
      turn(S.item && S.item.v ? S.item.v : K.stages && K.stages[S.stage].v);
    })), turn);
    return open;
  };
})();
