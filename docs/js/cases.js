/*
 * The Client cases view (data/cases.js): a made-up client and the steps of working out their
 * session, the same five questions (Atlas.CASE_STEPS) for every client. Each case can be read
 * worked, then studied with some steps blank, then all blank, so the learner takes over more of
 * the reasoning each time.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const esc = (s) => Atlas.esc(s);
  const STAGES = [["worked", "Worked"], ["faded", "Partly blank"], ["blank", "Blank"]];
  const HINTS = {
    worked: "Read how each step is worked out.",
    faded: "Some steps are blank. Work each one out, then tap its bar to check.",
    blank: "Every step is blank. Work each one out, then tap its bar to check.",
  };
  const S = { id: Atlas.CASES[0].id, stage: "worked", open: new Set() };

  function render() {
    const root = document.querySelector("#view-cases");
    const c = Atlas.CASES.find((x) => x.id === S.id);
    const blank = (st) => S.stage === "blank" || (S.stage === "faded" && st.fade);
    root.innerHTML = `<div class="cases">
      <p class="view-intro">Apply the course to a made-up client, with the same five questions every time. Read a case
        worked out first, then try it with some steps blank, then with every step blank. The clients and their stories were written for this site, not taken from
        the course; the answers come from the course, each with its source. These practise the course's traditional framework
        for shaping a session; they are not diagnosis or medical advice.</p>
      <div class="cases-split">
        <nav class="panel cases-list" aria-label="Cases"><ol>${Atlas.CASES.map((x) =>
          `<li><button type="button" data-case="${x.id}" aria-current="${x.id === S.id}"><b>${esc(x.n)}</b><span class="muted">${esc(x.exam)}</span></button></li>`).join("")}</ol></nav>
        <article class="panel case-card" aria-labelledby="case-h">
          <h2 id="case-h">${esc(c.n)}</h2>
          <div class="seg" role="group" aria-label="How much is worked out">${STAGES.map(([k, l]) =>
            `<button type="button" data-stage="${k}" aria-pressed="${S.stage === k}">${l}</button>`).join("")}</div>
          <div class="case-client"><span class="eyebrow">The client (made up)</span><p>${esc(c.client)}</p></div>
          <p class="muted case-hint">${HINTS[S.stage]}</p>
          <ol class="case-steps">${Atlas.CASE_STEPS.map((st, i) => {
            const hidden = blank(st) && !S.open.has(i);
            return `<li><b>${esc(st.q)}</b>
              ${hidden ? `<button type="button" class="case-blank" data-open="${i}" aria-label="Show the answer to step ${i + 1}"></button>`
                : `<ul>${c.steps[st.k].map((p) => `<li>${Atlas.linkText(p.t)}${p.go ? ` <a href="#${esc(p.go[0])}">${esc(p.go[1])}</a>` : ""}<div class="src">${esc(p.ref)}</div></li>`).join("")}</ul>`}</li>`;
          }).join("")}</ol>
          <p class="caution">Before any session, ask the interview questions, including pregnancy (Handbook 2.7). When in doubt, check it out: refer the client to their medical provider (2.9).</p>
        </article>
      </div></div>`;
  }

  Atlas.views.cases = function () {
    const root = document.querySelector("#view-cases");
    root.addEventListener("click", (e) => {
      const c = e.target.closest("[data-case]"), st = e.target.closest("[data-stage]"), o = e.target.closest("[data-open]");
      if (c && c.dataset.case !== S.id) Atlas.go("cases", c.dataset.case);
      else if (st) { S.stage = st.dataset.stage; S.open.clear(); render(); root.querySelector(`[data-stage="${S.stage}"]`).focus(); }
      else if (o) { S.open.add(Number(o.dataset.open)); render(); }
    });
  };
  /** Open case `id`, worked, or the one already open when there is none. */
  Atlas.casesGo = (id) => {
    if (id && id !== S.id && Atlas.CASES.some((x) => x.id === id)) { S.id = id; S.stage = "worked"; S.open.clear(); }
    render();
  };
})();
