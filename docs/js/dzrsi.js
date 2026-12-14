/*
 * The Standards and History view (the DZRSI written exam): Standards of Practice and AJJF and DZRSI History (Atlas.DZRSI,
 * data/dzrsi.js), one part at a time: its sections listed beside the open one, laid out by the
 * shape of its content.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => Atlas.esc(s);
  const PARTS = {
    standards: { label: "Standards of Practice", guide: "5.4", sections: Atlas.DZRSI.standards },
    history: { label: "AJJF and DZRSI History", guide: "6.3", sections: Atlas.DZRSI.history, fig: "timeline" },
  };
  let part = "standards";
  /* The section open in each part. */
  const open = Object.fromEntries(Object.keys(PARTS).map((k) => [k, PARTS[k].sections[0].id]));

  /** A section: its lead, its groups, any note, and the link to its study guide questions. */
  function card(s) {
    return `<article class="panel am-card dz-card" id="dz-${s.id}" aria-labelledby="dz-h-${s.id}">
      <span class="eyebrow">Handbook ${esc(s.ref)}</span>
      <h2 id="dz-h-${s.id}">${esc(s.t)}</h2>
      ${s.lead ? `<p class="am-lead">${esc(s.lead)}</p>` : ""}
      ${Atlas.groupsHtml(s.groups, "dz-" + s.id)}
      ${s.note ? `<div class="note-box">${esc(s.note)}</div>` : ""}
      ${Atlas.studyLink(Atlas.DZRSI.questions.filter((q) => q.sec === s.id).map((q) => "dz:" + q.id))}
    </article>`;
  }

  function render() {
    const p = PARTS[part], s = p.sections.find((x) => x.id === open[part]);
    $("#dz-mode").querySelectorAll("[data-part]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.part === part)));
    $("#dz-body").innerHTML = `
      <p class="muted" style="margin:0 0 10px">The study guide for this part is Handbook ${p.guide}.</p>
      ${p.fig ? `<section class="panel dz-wide"><h3 class="lens-muscle">At a glance</h3>${Atlas.figure(p.fig)}</section>` : ""}
      <div class="cases-split">
        <nav class="panel cases-list" aria-label="Sections"><ol>${p.sections.map((x) =>
          `<li><button type="button" data-dz="${x.id}" aria-current="${x.id === s.id}"><b>${esc(x.t)}</b><span class="muted">Handbook ${esc(x.ref)}</span></button></li>`).join("")}</ol></nav>
        ${card(s)}
      </div>`;
  }

  Atlas.views.dzrsi = function () {
    $("#view-dzrsi").innerHTML = `
      <p class="view-intro">The DZRSI written exam covers two subjects: Standards of Practice (ethics, hygiene, legal guidelines and boundaries) and the history of the AJJF, the DZRSI, Professor Okazaki and bodywork. Like each written exam, it needs at least 70%, with an average across the exams of at least 75% (Handbook 1.10-1.11). Everything here is a summary in our own words of the handbook sections the study guides name; drill it in <a href="#study" data-dz-quiz>Study, DZRSI mode</a>.</p>
      <div class="seg" id="dz-mode" role="group" aria-label="Exam part" style="margin-bottom:14px">
        <button data-part="standards">Standards of Practice</button><button data-part="history">History</button>
      </div>
      <div id="dz-body"></div>`;
    $("#dz-mode").addEventListener("click", (e) => {
      const b = e.target.closest("[data-part]");
      if (b && b.dataset.part !== part) Atlas.go("dzrsi", open[b.dataset.part]);
    });
    $("#view-dzrsi").addEventListener("click", (e) => {
      const d = e.target.closest("[data-dz]");
      if (d && d.dataset.dz !== open[part]) Atlas.go("dzrsi", d.dataset.dz);
      if (e.target.closest("[data-dz-quiz]")) { e.preventDefault(); Atlas.go("study"); Atlas.setStudyMode("dzrsi"); }
    });
    render();
  };
  /** Open the part that holds a section, showing that section. */
  Atlas.dzrsiGo = (sec) => {
    const found = Object.keys(PARTS).find((k) => PARTS[k].sections.some((s) => s.id === sec));
    if (!found) return;
    part = found;
    open[part] = sec;
    render();
  };
})();
