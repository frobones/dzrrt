/*
 * Two Lenses view: a bridge for people trained in Western medicine.
 * Sections: ground rules, frame shifts, translate a complaint (interactive),
 * and false-friend vocabulary.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => Atlas.esc(s);
  const GEN = `<span class="tag-outside">general knowledge</span>`;

  Atlas.views.lenses = function () {
    const L = Atlas.LENSES;
    const root = $("#view-lenses");
    root.innerHTML = `
      <p class="view-intro">For anyone who learned the body through Western anatomy and medicine. This page doesn't ask you to give that up. It shows which habits of thought change, how each lens reads a common complaint, and which familiar words mean something else. Western statements the course doesn't make are marked ${GEN}.</p>

      <section class="lens-section">
        <h2>Before you start</h2>
        <div class="rule-grid">${L.rules.map((r) => `<div class="rule"><h3>${esc(r.t)}</h3><p>${esc(r.d)}</p><div class="src">${esc(r.ref)}</div></div>`).join("")}</div>
      </section>

      <section class="lens-section">
        <h2>How the frame shifts</h2>
        <p class="muted lens-lede">Each card names a habit of thought that changes and what to remember. Open one to compare the Western habit with the Eastern lens.</p>
        <div class="shift-list">${L.shifts.map((s, i) => `
          <article class="shift">
            <h3>${esc(s.k)}</h3>
            <dl class="shift-short"><dt>Western</dt><dd class="muted">${esc(s.ws)}</dd><dt>Eastern</dt><dd>${esc(s.es)}</dd></dl>
            <p class="shift-why">${esc(s.why)}</p>
            <div class="folds">${Atlas.fold(`lens-shift-${i}`, "Compare the two lenses", `
              <div class="shift-cols">
                <div class="lens-w"><span class="eyebrow">Western habit</span>${s.wGen ? GEN : ""}<p>${esc(s.w)}</p></div>
                <div class="lens-e"><span class="eyebrow">Eastern lens</span><p>${esc(s.e)}</p><div class="src">${esc(s.ref)}</div></div>
              </div>`)}</div>
          </article>`).join("")}</div>
      </section>

      <section class="lens-section">
        <h2>Translate a complaint</h2>
        <p class="muted lens-lede">Pick a common complaint to see how each lens describes it. To work out a session for it, open its client case.</p>
        <div class="chips" id="cmp-pick">${L.complaints.map((c, i) => `<button class="chip" data-c="${i}" aria-pressed="${i === 0}">${esc(c.name)}</button>`).join("")}</div>
        <div id="cmp"></div>
      </section>

      <section class="lens-section">
        <h2>False friends</h2>
        <p class="muted lens-lede">Words you already know that mean something else here. Each card gives the everyday Western sense first, in grey (${GEN}), then what the course means by it.</p>
        ${L.terms.map((g) => `
          <h3 class="term-group">${esc(g.h)}</h3>
          <div class="term-grid">${g.items.map((t) => {
            const el = t.phase && Atlas.ELEMENTS[t.phase];
            return `<article class="term"${el ? ` style="--edge: var(${el.color})"` : ""}>
              <div class="term-head"><h4>${esc(t.t)}</h4>${el ? `<span class="term-phase">${esc(el.name)}</span>` : ""}</div>
              <p class="term-w">Western sense: ${esc(t.w)}</p>
              <ul class="term-e">${t.e.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
              <div class="src">Handbook ${esc(t.ref)}</div></article>`;
          }).join("")}</div>`).join("")}
      </section>`;

    initComplaints(L);
  };

  /* ---------- Translate a complaint ---------- */
  function initComplaints(L) {
    let ci = 0;
    function render() {
      const c = L.complaints[ci], k = Atlas.CASES.find((x) => x.id === c.case);
      $("#cmp").innerHTML = `
        <div class="panel translate">
          <div class="lens-w"><span class="eyebrow">Western lens</span>${c.westGen ? GEN : ""}<p>${esc(c.west)}</p><div class="src">${esc(c.westRef)}</div></div>
          <div class="lens-e"><span class="eyebrow">Eastern lens</span><p>${esc(c.east)}</p><div class="src">${esc(c.eastRef)}</div></div>
          <a class="translate-case" href="#case-${esc(k.id)}">Work it as a client case: ${esc(k.n)} →</a>
        </div>`;
    }
    const pick = (i) => {
      ci = i;
      $("#cmp-pick").querySelectorAll("[data-c]").forEach((x) => x.setAttribute("aria-pressed", String(Number(x.dataset.c) === i)));
      render();
    };
    $("#cmp-pick").addEventListener("click", (e) => {
      const b = e.target.closest("[data-c]"); if (!b) return;
      pick(Number(b.dataset.c));
      Atlas.setHash("cx-" + L.complaints[ci].id);
    });
    /** Open one complaint by id (a review card's link or search) and scroll to it. */
    Atlas.lensesGo = (id) => {
      const i = L.complaints.findIndex((c) => c.id === id);
      if (i < 0) return;
      pick(i);
      /* After the tab switch's own scroll to the top. */
      requestAnimationFrame(() => $("#cmp-pick").closest(".lens-section").scrollIntoView({ block: "start" }));
    };
    render();
  }
})();
