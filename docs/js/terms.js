/*
 * Body Terms view: the Western anatomical vocabulary from the handbook worksheets,
 * tied back to the points and kata steps that use it.
 * Sections: the two anatomical positions, directions and planes on the 3D body,
 * movements on the 3D skeleton (terms3d.js), and a searchable glossary.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => Atlas.esc(s);
  const GEN = `<span class="tag-outside">general knowledge</span>`;
  const TCM = `<span class="tag-outside">general TCM</span>`;

  /* Points whose location text matches a term, plus any listed by hand. */
  function pointHits(re, extra = []) {
    const out = new Set(extra);
    if (re) for (const id in Atlas.POINTS) {
      const p = Atlas.POINTS[id];
      /* Exam view matches only the course's own wording for where a point is. */
      const text = Atlas.examOnly() ? (p.where ? p.where.t : "") : `${p.where ? p.where.t : ""} ${p.loc || ""} ${p.find || ""}`;
      if (re.test(text)) out.add(id);
    }
    return [...out].filter((id) => Atlas.POINTS[id]);
  }
  function kataHits(re) {
    if (!re) return [];
    return Atlas.KATA.filter((s, i) => re.test(`${s.t} ${s.note || ""}`) && Atlas.KATA.findIndex((x) => x.n === s.n) === i);
  }
  const kataChip = (s) => `<button class="chip" data-kata="${Atlas.KATA.indexOf(s)}">Step ${esc(s.n)} · ${esc(s.t)}</button>`;
  const ptList = (ids) => ids.map((id) => `${Atlas.ptLink(id)} <span class="muted">${esc(Atlas.pointName(Atlas.POINTS[id]))}</span>`).join(" · ");

  let pickDir = null, findGloss = null;
  /**
   * Open one review card's term: dir-<id> or plane-<id> (picked in Directions and planes),
   * pose-<id> (a starting position), move-<id> (its movement card) or g-<term> (the glossary, filtered to it).
   */
  Atlas.termsGo = (arg) => {
    const [kind, ...rest] = arg.split("-"), id = rest.join("-");
    let el = null;
    if ((kind === "dir" || kind === "plane") && pickDir(id)) el = $("#dir-card");
    else if (kind === "pose") el = $(`.pose[data-p="${CSS.escape(id)}"]`);
    else if (kind === "move") el = $(`.move[data-m="${CSS.escape(id)}"]`);
    else if (kind === "g") { findGloss(id); el = $("#gloss"); }
    /* After the tab switch's own scroll to the top. */
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: "start" }));
  };

  document.addEventListener("scopechange", () => { if ($("#view-terms").innerHTML) Atlas.views.terms(); });

  Atlas.views.terms = function () {
    /* Exam view leaves out general entries, except a glossary term a worksheet asks for (it has a src). */
    const ex = Atlas.examOnly(), A = Atlas.TERMS;
    const glossary = A.glossary.filter((g) => !ex || ((!g.gen || g.src) && !g.tcm));
    const T = {
      ...A, glossary,
      directions: A.directions.filter((d) => !ex || !d.gen),
      moves: A.moves.filter((m) => !ex || !m.gen),
      cats: Object.fromEntries(Object.entries(A.cats).filter(([k]) => glossary.some((g) => g.cat === k))),
    };
    const root = $("#view-terms");
    root.innerHTML = `
      <div class="terms-head">
        <p class="view-intro">The Western words for directions, planes and movements. Handbook 4.6-4.8 asks you to define them, and Netter plates 1-1 to 1-3 give the definitions. Each term also shows the everyday word this atlas uses in its point locations, and the points and kata steps it describes.</p>
        ${Atlas.scopeSwitch("Exam: the terms the worksheets ask for. Everything adds more terms, labelled general.")}
      </div>

      <section class="lens-section">
        <h2>Two starting positions</h2>
        <p class="muted lens-lede">Direction words always assume a standard pose. The two traditions use different ones, and the difference explains which way the channels flow.</p>
        <div class="pose-grid">${T.positions.map((p) => `
          <div class="panel pose" data-p="${p.id}">
            ${figureBox("pose-" + p.id, `${p.alt}. Drag to turn.`)}
            <div><h3>${esc(p.t)}</h3><p>${esc(p.d)}${p.why ? ` ${esc(p.why)}` : ""}</p><div class="src">${esc(p.ref)}</div>${p.gen ? GEN : ""}</div>
          </div>`).join("")}</div>
      </section>

      <section class="lens-section">
        <h2>Directions and planes</h2>
        <p class="muted lens-lede">Pick a pair of terms or a plane to see it on the body. ${Atlas.coarse ? "Drag with two fingers" : "Drag"} to turn the body.</p>
        <div class="chips" id="dir-pick" role="group" aria-label="Directions and planes">
          ${T.directions.map((d) => `<button class="chip" data-d="${d.id}">${esc(d.a)} · ${esc(d.b)}</button>`).join("")}
          ${T.planes.map((p) => `<button class="chip chip-plane" data-d="${p.id}">${esc(p.t)}</button>`).join("")}
        </div>
        <div class="dir-map">
          <div id="dir-fig"></div>
          <div class="panel" id="dir-card"></div>
        </div>
      </section>

      <section class="lens-section">
        <h2>Movements</h2>
        <p class="muted lens-lede">Each skeleton shows the start in solid bone and where each movement ends as a tinted ghost. ${Atlas.coarse ? "Tap" : "Point at"} a figure to play it, drag ${Atlas.coarse ? "with two fingers " : ""}to turn it (double-${Atlas.coarse ? "tap" : "click"} to reset), or press a term to hold that position. Netter plate 1-3 defines each movement. Muscles come from the handbook's muscle charts or the Netter plate named, unless marked ${GEN}.</p>
        <div class="move-grid">${T.moves.map(moveCard).join("")}</div>
        <p class="v3d-credit">${Atlas.BODY_CREDIT}</p>
      </section>

      <section class="lens-section">
        <h2>Glossary</h2>
        <p class="muted lens-lede">Landmarks, bony features and the place words that point locations depend on, plus the abbreviations the handbook and this site use. Open a count to see the points that use a term.</p>
        <div class="gloss-tools">
          <input class="search" id="gloss-q" type="search" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Search terms, like crease, ankle or GCT" aria-label="Search the glossary">
          <div class="chips" id="gloss-cats">
            <button class="chip" data-cat="" aria-pressed="true">All</button>
            ${Object.entries(T.cats).map(([k, v]) => `<button class="chip" data-cat="${k}" aria-pressed="false">${esc(v)}</button>`).join("")}
          </div>
        </div>
        <div class="gloss-grid" id="gloss"></div>
      </section>`;

    initPositions(root, T);
    initDirections(T);
    initMoves(root, T);
    initGlossary(T);
  };

  /* ---------- Positions ---------- */
  let poseFigures = [];

  async function initPositions(root, T) {
    poseFigures.forEach((c) => c.dispose());
    poseFigures = [];
    const boxes = [...root.querySelectorAll(".pose .demo")];
    try {
      const { stage, FigureCard } = await Atlas.loadTermFigures();
      const figures = await Promise.all(T.positions.map((p) => stage.body(p.id)));
      /* The page may have been drawn again while these loaded. */
      if (boxes[0].isConnected) poseFigures = figures.map((f, i) => new FigureCard(stage, goLive(boxes[i]), f));
    } catch (err) {
      console.error("The starting positions could not start; their still pictures stay", err);
    }
  }

  /* ---------- Directions and planes ---------- */
  let dirFigure = null;

  /** Show a direction pair's or plane's still picture, then the live body in its place once it is ready. */
  async function showDirection(d) {
    const host = $("#dir-fig"), plane = Boolean(d.t);
    dirFigure?.dispose();
    dirFigure = null;
    host.innerHTML = figureBox(`${plane ? "plane" : "dir"}-${d.id}`, `${plane ? d.t : `${d.a} and ${d.b}`} on the body. Drag to turn.`);
    const box = host.firstElementChild;
    try {
      const { stage, FigureCard } = await Atlas.loadTermFigures();
      const figure = await stage.body(d.id);
      /* Another term may have been picked while this one loaded. */
      if (box.isConnected) dirFigure = new FigureCard(stage, goLive(box), figure, [d.a, d.b]);
    } catch (err) {
      console.error("The body figure could not start; its still picture stays", err);
    }
  }

  function initDirections(T) {
    const byId = Object.fromEntries([...T.directions, ...T.planes].map((d) => [d.id, d]));

    function pick(id) {
      const d = byId[id];
      $("#dir-pick").querySelectorAll("[data-d]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.d === id)));
      $("#dir-card").innerHTML = d.t ? planeCard(d) : dirCard(d, pointHits(d.re));
      showDirection(d);
    }

    $("#dir-pick").addEventListener("click", (e) => {
      const b = e.target.closest("[data-d]");
      if (b) { pick(b.dataset.d); Atlas.setHash(`tm-${T.planes.some((p) => p.id === b.dataset.d) ? "plane" : "dir"}-${b.dataset.d}`); }
    });
    pickDir = (id) => byId[id] && (pick(id), true);
    pick("si");
  }

  function dirCard(d, pts) {
    const kata = kataHits(d.re);
    return `
      <span class="eyebrow">Terms of relationship</span>${d.ref ? ` <span class="src">${esc(d.ref)}</span>` : ""}${d.gen ? ` ${GEN}` : ""}
      <div class="dir-pair">
        <div><h3 class="term-a">${esc(d.a)}</h3><p>${esc(d.da) + (d.aAlt ? ` Also called ${esc(d.aAlt)}.` : "")}</p></div>
        <div><h3 class="term-b">${esc(d.b)}</h3><p>${esc(d.db) + (d.bAlt ? ` Also called ${esc(d.bAlt)}.` : "")}</p></div>
      </div>
      <div class="card-prose" style="margin-top:12px"><p>${esc(d.ex)}</p><p class="muted">In this atlas: ${esc(d.plain)}</p>
      ${d.tcm ? `<p class="muted">${esc(d.tcm)} ${TCM}</p>` : ""}</div>
      ${Atlas.linkRows([["Kata steps", `${kata.map(kataChip).join("")}`]])}
      <div class="folds">${Atlas.fold("tm-dir-pts", `Points that use these words <span class="fold-sum">${pts.length}</span>`,
        pts.length ? `<div class="pt-wrap">${ptList(pts)}</div>` : `<p class="muted" style="margin:0">No point location in this atlas uses these words.</p>`)}</div>`;
  }

  function planeCard(p) {
    return `
      <span class="eyebrow">Body plane</span> <span class="src">Netter plate 1-2; Handbook 4.8</span>
      <h3 class="lens-muscle">${esc(p.t)}</h3>
      <p style="margin:0">${esc(p.d)}</p>
      <p style="margin:0">${esc(p.ex)}</p>`;
  }

  /* ---------- Movements ---------- */
  /** A figure's place on the page: its still picture, and the hidden canvas for the live one. */
  const figureBox = (name, label) => `<div class="demo">
      <img src="img/terms/${name}.webp" alt="${esc(label.split(".")[0])}" loading="lazy">
      <canvas tabindex="0" role="img" aria-label="${esc(label)}" hidden></canvas>
    </div>`;
  /** Swap the still for the canvas, and return the canvas to draw on. */
  const goLive = (box) => {
    const canvas = box.querySelector("canvas");
    canvas.hidden = false;
    box.querySelector("img").hidden = true;
    return canvas;
  };

  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* The pose each chip holds: the end of the first term, or of the second (terms3d.js). */
  const POSE = { a: 1, b: -1 };

  function moveCard(m) {
    const sides = [m.a, m.b].filter(Boolean);
    return `
      <article class="panel move" data-m="${m.id}">
        ${figureBox("move-" + m.id, `${m.a.t}${m.b ? " and " + m.b.t : ""} on the skeleton. Press Enter to play; drag to turn.`)}
        <p class="demo-view muted">${esc(m.view)}</p>
        <div class="chips">${sides.map((s) => `<button class="chip ${s.st === "b" ? "term-b" : "term-a"}" data-st="${s.st}" aria-pressed="false">${esc(s.t)}</button>`).join("")}</div>
        ${sides.map((s) => `<div><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></div>`).join("")}
        <p class="move-mus"><span class="eyebrow">Muscles</span>${m.musGen ? GEN : ""} ${esc(m.mus)}</p>
        ${m.kata.length ? `<div class="chips">${m.kata.map((n) => Atlas.KATA.find((s) => s.n === n)).filter(Boolean).map(kataChip).join("")}</div>` : ""}
        <div class="src">${esc(m.ref)}</div>${m.gen ? GEN : ""}
      </article>`;
  }

  let moveCards = [];

  /** Swap each card's still picture for the live skeleton once the cards come near the screen. */
  function initMoves(root, T) {
    moveCards.forEach((c) => c.dispose());
    moveCards = [];
    const grid = root.querySelector(".move-grid");
    const near = new IntersectionObserver(async (seen) => {
      if (!seen.some((e) => e.isIntersecting)) return;
      near.disconnect();
      let live;
      try {
        const { stage, FigureCard } = await Atlas.loadTermFigures();
        live = { stage, FigureCard, figures: await Promise.all(T.moves.map((m) => stage.movement(m.id))) };
      } catch (err) {
        /* The stills show every end position, so without WebGL only the playing is lost. */
        console.error("Movement figures could not start", err);
        grid.querySelectorAll("button[data-st]").forEach((b) => { b.disabled = true; });
        return;
      }
      if (grid.isConnected) T.moves.forEach((m, i) => bindMove(grid.querySelector(`[data-m="${m.id}"]`), m, live.figures[i], live));
    }, { rootMargin: "400px" });
    near.observe(grid);
  }

  function bindMove(el, m, figure, { stage, FigureCard }) {
    const canvas = goLive(el.querySelector(".demo")), chips = [...el.querySelectorAll("button[data-st]")];
    const card = new FigureCard(stage, canvas, figure, Atlas.moveLabels(m));
    moveCards.push(card);
    let playing = false, held = null;
    const show = () => chips.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.st === held)));
    const play = () => { playing = true; held = null; show(); card.play(); };
    const hold = (st) => { playing = false; held = st; show(); card.hold(POSE[st] ?? 0); };
    chips.forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.st === held) hold(null);
      else if (b.dataset.st === "spin") { if (playing) hold(null); else { play(); b.setAttribute("aria-pressed", "true"); } }
      else hold(b.dataset.st);
    }));
    const toggle = () => (playing ? hold(null) : play());
    canvas.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      toggle();
    });
    /* With a mouse, pointing plays it; on a touch screen a tap does. A chip's pose stays until it is released. */
    if (Atlas.coarse) canvas.addEventListener("click", toggle);
    else {
      canvas.addEventListener("pointerenter", () => { if (!held && !reduced()) play(); });
      canvas.addEventListener("pointerleave", () => { if (playing) hold(null); });
    }
  }

  const redraw = () => [...poseFigures, dirFigure, ...moveCards].forEach((c) => c?.draw());
  new MutationObserver(redraw).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", redraw);

  /* ---------- Glossary ---------- */
  function initGlossary(T) {
    const entries = T.glossary.map((g) => ({ ...g, hits: pointHits(g.re, g.pts) }));
    let cat = "", q = "";

    function render() {
      const ql = q.trim().toLowerCase();
      const list = entries.filter((g) => (!cat || g.cat === cat)
        && (!ql || `${g.t} ${g.alt || ""} ${g.d}`.toLowerCase().includes(ql)));
      $("#gloss").innerHTML = list.length ? list.map((g) => `
        <div class="gloss">
          <div class="gloss-top"><h3>${esc(g.t)}</h3><span class="chip">${esc(T.cats[g.cat])}</span></div>
          ${g.alt ? `<p class="plain"><span class="eyebrow">Also called</span> ${esc(g.alt)}</p>` : ""}
          <p>${esc(g.d)}${g.tcm ? ` ${TCM}` : g.gen ? ` ${GEN}` : ""}</p>
          ${g.hits.length ? `<details><summary>${g.hits.length} point${g.hits.length === 1 ? "" : "s"} in this atlas</summary><div class="pt-wrap">${ptList(g.hits)}</div></details>` : ""}
          ${g.src ? `<div class="src">${esc(g.src)}</div>` : ""}
        </div>`).join("")
        : `<p class="muted">No terms match "${esc(q)}". Try a plainer word, like "ankle" or "elbow".</p>`;
    }

    $("#gloss-q").addEventListener("input", (e) => { q = e.target.value; render(); });
    findGloss = (t) => {
      cat = "";
      q = $("#gloss-q").value = t;
      $("#gloss-cats").querySelectorAll("[data-cat]").forEach((x) => x.setAttribute("aria-pressed", String(!x.dataset.cat)));
      render();
    };
    $("#gloss-cats").addEventListener("click", (e) => {
      const b = e.target.closest("[data-cat]"); if (!b) return;
      cat = b.dataset.cat;
      $("#gloss-cats").querySelectorAll("[data-cat]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      render();
    });
    render();
  }
})();
