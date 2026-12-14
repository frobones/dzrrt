/*
 * The DZRSI exam view: Standards of Practice and AJJF and DZRSI History (Atlas.DZRSI,
 * data/dzrsi.js), one part at a time, each topic a card with its handbook reference.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => Atlas.esc(s);
  const PARTS = {
    standards: { label: "Standards of Practice", guide: "5.4", sections: Atlas.DZRSI.standards },
    history: { label: "AJJF and DZRSI History", guide: "6.3", sections: Atlas.DZRSI.history },
  };
  let part = "standards";

  /* Each section's quiz questions, to check yourself before moving on; ratings feed the review. */
  function check(s) {
    const qs = Atlas.DZRSI.questions.filter((q) => q.sec === s.id);
    if (!qs.length) return "";
    return Atlas.fold("dz-check", `Check yourself <span class="fold-sum">${qs.length} question${qs.length > 1 ? "s" : ""}</span>`,
      `<p class="muted">Say each answer, then tap its bar. Your rating joins the Daily review.</p>
      <div class="dz-check">${qs.map((q) => Atlas.testCard("dz:" + q.id,
        `<p class="dz-q"><b>${esc(q.q)}</b></p>${Atlas.ans(esc(q.a), "Answer")}<div class="src">Handbook ${esc(q.ref)}</div>`, true)).join("")}</div>`);
  }

  function card(s) {
    return `<section class="panel dz-card" id="dz-${s.id}">
      <h3 class="lens-muscle">${esc(s.t)}</h3>
      <div class="src">Handbook ${esc(s.ref)}</div>
      ${s.lead ? `<p style="margin:0">${esc(s.lead)}</p>` : ""}
      ${s.groups.map((g) => `${g.h ? `<h4>${esc(g.h)}</h4>` : ""}<ul>${g.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`).join("")}
      ${s.note ? `<div class="note-box">${esc(s.note)}</div>` : ""}
      ${((c) => (c ? `<div class="folds">${c}</div>` : ""))(check(s))}
    </section>`;
  }

  function render() {
    const p = PARTS[part];
    $("#dz-mode").querySelectorAll("[data-part]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.part === part)));
    $("#dz-body").innerHTML = `
      <p class="muted" style="margin:0 0 10px">The study guide for this part is Handbook ${p.guide}. Jump to:</p>
      <div class="chips dz-jump">${p.sections.map((s) => `<a class="chip" href="#" data-jump="${s.id}">${esc(s.t)}</a>`).join("")}</div>
      <div class="dz-grid">${p.sections.map(card).join("")}</div>`;
  }

  Atlas.views.dzrsi = function () {
    $("#view-dzrsi").innerHTML = `
      <p class="view-intro">The DZRSI written exam covers two subjects: Standards of Practice (ethics, hygiene, legal guidelines and boundaries) and the history of the AJJF, the DZRSI, Professor Okazaki and bodywork. Like each written exam, it needs at least 70%, with an average across the exams of at least 75% (Handbook 1.10-1.11). Everything here is a summary in our own words of the handbook sections the study guides name; drill it in <a href="#study" data-dz-quiz>Study, DZRSI mode</a>.</p>
      <div class="seg" id="dz-mode" role="group" aria-label="Exam part" style="margin-bottom:14px">
        <button data-part="standards">Standards of Practice</button><button data-part="history">History</button>
      </div>
      <div id="dz-body"></div>`;
    $("#dz-mode").addEventListener("click", (e) => { const b = e.target.closest("[data-part]"); if (b) { part = b.dataset.part; render(); } });
    $("#view-dzrsi").addEventListener("click", (e) => {
      const j = e.target.closest("[data-jump]");
      if (j) { e.preventDefault(); document.getElementById("dz-" + j.dataset.jump).scrollIntoView({ block: "start", behavior: "smooth" }); }
      if (e.target.closest("[data-dz-quiz]")) { e.preventDefault(); Atlas.go("study"); Atlas.setStudyMode("dzrsi"); }
    });
    render();
  };
  /** Open the part that holds a section, with its Check yourself fold open, and scroll to it. */
  Atlas.dzrsiGo = (sec) => {
    const found = Object.keys(PARTS).find((k) => PARTS[k].sections.some((s) => s.id === sec));
    if (!found) return;
    part = found;
    render();
    const el = document.getElementById("dz-" + sec), fold = el.querySelector("details.fold");
    if (fold) fold.open = true;
    /* After the tab switch's own scroll to the top. */
    requestAnimationFrame(() => el.scrollIntoView({ block: "start" }));
  };
})();
