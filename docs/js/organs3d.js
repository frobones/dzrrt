/*
 * The Anatomy tab's Organs panel: the major organs (Atlas.ORGAN_LIST) on the 3D body, by body
 * system. Click an organ, or pick it from the list, for its name, system and place. "Hide the
 * names" is a self-test: click an organ, or ask for one, say what it is, then check. It saves no
 * progress. anatomy.js opens the panel and lends it the page's figure column and viewer.
 */
window.Atlas = window.Atlas || {};

(function () {
  const esc = (s) => Atlas.esc(s);
  const ORGANS = Atlas.ORGAN_LIST, SYSTEMS = Atlas.ORGAN_SYSTEMS;
  const PARTS = new Set(ORGANS.flatMap((o) => o.parts));
  const byId = (id) => ORGANS.find((o) => o.id === id) || null;
  const ofPart = (p) => ORGANS.find((o) => o.parts.includes(p));
  const pieceOf = (mesh) => mesh.userData.name ?? mesh.name;
  const sysName = (o) => [o.sys, o.also].filter(Boolean).map((k) => SYSTEMS[k].n).join("; also ");
  const swatch = (k) => `<span class="sw-swatch" style="background:#${SYSTEMS[k].color.toString(16).padStart(6, "0")}"></span>`;
  /* Kept while the panel is away: the organ picked, and the self-test (told: its answer is showing; queue: organs still to ask). */
  const S = { organ: null, test: false, told: false, queue: [] };

  /**
   * Draw the panel in page.body, starting on organ `id` ("all" for none; undefined keeps the last).
   * page: the Anatomy tab's { body, figColumn, bindFigures, makeViewer, whenLoaded, revealFigure }.
   * Returns a function that opens another organ without rebuilding the panel.
   */
  Atlas.organPanel = function (page, id) {
    const $ = (q) => page.body.querySelector(q);
    let viewer = null, ghost = null;
    page.body.innerHTML = `<div class="anat-grid">
      <div class="rail panel">
        <p class="muted anat-count">${ORGANS.length} major organs, by body system</p>
        <div class="anat-list" id="org-items">${Object.keys(SYSTEMS).map((k) => `<h4><span class="organ-sys">${swatch(k)}${esc(SYSTEMS[k].n)}</span></h4>${
          ORGANS.filter((o) => o.sys === k).map((o) => `<button type="button" data-organ="${o.id}" aria-pressed="false">${esc(o.n)}</button>`).join("")}`).join("")}</div>
        <p class="muted" id="org-hidden">The names are hidden while you test yourself.</p>
      </div>
      ${page.figColumn("org", `<button class="chip" type="button" id="org-test" aria-pressed="false">Hide the names</button>`)}
      <div class="panel anat-card" id="org-card" aria-live="polite"></div>
    </div>`;

    function draw() {
      const o = S.organ, ask = S.test && !S.told;
      $("#org-test").setAttribute("aria-pressed", String(S.test));
      $("#org-items").hidden = S.test;
      $("#org-hidden").hidden = !S.test;
      page.body.querySelectorAll("[data-organ]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.organ === (o && o.id))));
      const next = `<button type="button" class="chip" data-next>${o ? "Another organ" : "Show me one"}</button>`;
      const head = (t) => `<span class="eyebrow">${S.test ? "Test yourself" : "Organs"}</span><h3 class="lens-muscle">${t}</h3>`;
      $("#org-card").innerHTML = !o
        ? S.test
          ? `${head("Name the organ")}<p>Click an organ, or have one picked for you. Say its name, where it sits and its system, then check.</p><div class="chips">${next}</div>`
          : `${head("The major organs")}<p>The exam asks three things about each: its name, where it sits and its system (Handbook 4.54). Pick one from the list, or click it on the body.</p>
            <p class="muted">The 3D body is male, so it has no uterus or ovaries.</p><div class="chips"><a class="chip" href="#or-regions">Read where they sit</a></div>`
        : ask
          ? `${head("Which organ is this?")}<p>Say its name, where it sits and its system.</p><div class="chips"><button type="button" class="chip" data-tell>Show the answer</button>${next}</div>`
          : `${head(esc(o.n))}${Atlas.glance([["System", `<span class="organ-sys">${swatch(o.sys)}${esc(sysName(o))}</span>`, "", true], ["Where it sits", esc(o.where), "", true]])}
            <p class="src">${esc(o.ref)}</p><div class="chips">${S.test ? next : `<a class="chip" href="#or-${o.sec}">Read more</a>`}</div>`;
      if (ghost) paint();
    }
    /* The picked organ is orange and the rest see-through; with none picked, each has its system's color. */
    function paint() {
      viewer.meshesNamed(viewer.groups.organs, PARTS).forEach((mesh) => {
        const o = ofPart(pieceOf(mesh));
        mesh.material = !S.organ ? viewer.mats["organ:" + o.sys] : o === S.organ ? viewer.mats.focus : ghost;
      });
      viewer.render();
    }
    function show(o) {
      S.organ = o;
      S.told = false;
      draw();
    }
    /* Your own pick is a step for the Back button, except in a test, where the address would give the answer. */
    function pick(o) {
      /* Picking the same organ again puts it back; in a test that would lose the question. */
      show(o === S.organ && !S.test ? null : o);
      if (!S.test) Atlas.setHash("organ-" + (S.organ ? S.organ.id : "all"));
    }
    const turn = (side) => { if (ghost) viewer.frame(viewer.meshesNamed(viewer.groups.organs, PARTS), side); };
    /* A link names an organ, so it ends a test. */
    const open = (want) => {
      S.test = false;
      show(byId(want));
      return true;
    };

    page.body.firstElementChild.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.organ) { pick(byId(b.dataset.organ)); page.revealFigure(); }
      else if (b.id === "org-test") { S.test = !S.test; show(null); Atlas.setHash("organ-all"); }
      else if ("tell" in b.dataset) { S.told = true; draw(); }
      else if ("next" in b.dataset) {
        /* Each organ comes up once, in random order, before any repeats. */
        if (!S.queue.length) S.queue = ORGANS.filter((o) => o !== S.organ);
        show(S.queue.splice(Math.floor(Math.random() * S.queue.length), 1)[0]);
        page.revealFigure();
      }
    });
    if (id) open(id); else draw();

    page.bindFigures("org", () => page.makeViewer($("#org-3d"), {
      layers: ["bones", "organs"],
      onOrgan: (p) => pick(ofPart(p)),
      organName: (p) => (S.test ? "" : ofPart(p).n),
    }).then((v) => page.whenLoaded(v, () => {
      viewer = v;
      /* The bones are see-through, to place the organs by; pieces no organ on the list owns are left out. */
      ghost = v.mats.bones.clone();
      Object.assign(ghost, { transparent: true, opacity: 0.2, depthWrite: false });
      Object.assign(v.mats.bones, { transparent: true, opacity: 0.22, depthWrite: false, needsUpdate: true });
      v.groups.organs.traverse((m) => { if (m.isMesh) m.visible = PARTS.has(pieceOf(m)); });
      draw();
      turn("front");
    })), turn);
    return open;
  };
})();
