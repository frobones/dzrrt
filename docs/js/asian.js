/*
 * The Asian Medicine reading pages (data/asian.js): Foundations and Chuden Ichi additions. Each
 * page lists its sections beside the open one; a section shows what to know, its video chapter
 * and related pages, and a Check yourself fold whose questions are review cards ("am:" keys).
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const esc = (s) => Atlas.esc(s);
  const PAGES = ["foundations", "chuden"];
  const open = { foundations: Atlas.ASIAN.foundations.sections[0].id, chuden: Atlas.ASIAN.chuden.sections[0].id };

  /** The page ("foundations" or "chuden") that holds section `id`, or null. */
  Atlas.asianPageOf = (id) => PAGES.find((p) => Atlas.ASIAN[p].sections.some((s) => s.id === id)) || null;

  function check(s) {
    return Atlas.fold("am-check", `Check yourself <span class="fold-sum">${s.cards.length} question${s.cards.length > 1 ? "s" : ""}</span>`,
      `<p class="muted">Say each answer, then tap its bar. Your rating joins the Daily review.</p>
      <div class="dz-check">${s.cards.map((c) => Atlas.testCard("am:" + c.id,
        `<p class="dz-q"><b>${esc(c.q)}</b></p>${Atlas.ans(esc(c.a), "Answer")}`, true)).join("")}</div>`);
  }

  function section(s) {
    const links = [...(s.watch ? [s.watch] : []), ...(s.see || [])];
    return `<article class="panel am-card" aria-labelledby="am-h">
      <span class="eyebrow">Handbook ${esc(s.ref)}</span>
      <h2 id="am-h">${esc(s.t)}</h2>
      <p class="am-lead">${esc(s.lead)}</p>
      ${s.groups.map((g) => `${g.h ? `<h4>${esc(g.h)}</h4>` : ""}<ul>${g.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`).join("")}
      ${s.note ? `<div class="note-box">${Atlas.badge("course", "Source note")} ${esc(s.note)}</div>` : ""}
      ${links.length ? `<div class="chips">${links.map(([h, l], i) => `<a class="chip" href="#${esc(h)}">${i === 0 && s.watch ? "▶ " : ""}${esc(l)}</a>`).join("")}</div>` : ""}
      <div class="folds">${check(s)}</div>
    </article>`;
  }

  function render(page) {
    const P = Atlas.ASIAN[page], s = P.sections.find((x) => x.id === open[page]);
    document.querySelector("#view-" + page).innerHTML = `<div class="cases">
      <p class="view-intro">${esc(P.lead)} <span class="src">${esc(P.ref)}</span></p>
      ${P.note ? `<p class="muted am-note">${esc(P.note)}</p>` : ""}
      <div class="cases-split">
        <nav class="panel cases-list" aria-label="Sections"><ol>${P.sections.map((x) =>
          `<li><button type="button" data-am="${x.id}" aria-current="${x.id === s.id}"><b>${esc(x.t)}</b><span class="muted">Handbook ${esc(x.ref)}</span></button></li>`).join("")}</ol></nav>
        ${section(s)}
      </div></div>`;
  }

  PAGES.forEach((page) => {
    Atlas.views[page] = function () {
      document.querySelector("#view-" + page).addEventListener("click", (e) => {
        const b = e.target.closest("[data-am]");
        if (b && b.dataset.am !== open[page]) Atlas.go(page, b.dataset.am);
      });
    };
  });
  /** Show section `id` on its page, or the one already open when there is none. */
  Atlas.asianGo = (page, id) => {
    if (id && Atlas.asianPageOf(id) === page) open[page] = id;
    render(page);
  };
})();
