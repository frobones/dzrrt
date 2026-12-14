/*
 * Seifukujitsu view: the Chuden Ichi arts (Atlas.ARTS, data/arts.js) as a list filtered by
 * number, Japanese name or condition, and a card for the one picked. A pick is a step for
 * Back (#art-<n>).
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => Atlas.esc(s);
  const byN = Object.fromEntries(Atlas.ARTS.map((a) => [a.n, a]));
  let current = Atlas.ARTS[0].n;

  /** An art's name, condition, areas, technique and the handbook's referral and heritage notes. */
  Atlas.artFacts = function (a) {
    return `<span class="eyebrow">Seifukujitsu #${a.n}</span>
      <h3 class="lens-muscle">${esc(a.jp)}</h3>
      ${a.words ? `<p class="muted" style="margin:0">${esc(a.words)}</p>` : ""}
      ${Atlas.testCard("art:" + a.n, `<dl class="essentials">
        <div><dt>Condition</dt><dd>${Atlas.ans(`<span style="font-size:17px">${esc(a.en)}</span>`, "Condition")}</dd></div>
        <div><dt>Where the work goes</dt><dd>${Atlas.ans(`<ul>${a.areas.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`, "Where the work goes")}</dd></div></dl>`)}
      ${a.refer ? `<div class="caution"><b>Refer.</b> ${esc(Atlas.ARTS_REFER[a.refer])}</div>` : ""}
      <div class="d-section"><h4>Technique</h4><p style="margin:0">${esc(a.tech)}</p></div>
      ${a.heritage ? `<div class="note-box"><b>Heritage note.</b> ${esc(a.heritage)}</div>` : ""}
      <div class="src">Handbook ${esc(a.ref)}</div>`;
  };

  Atlas.views.arts = function () {
    $("#view-arts").innerHTML = `
      <p class="view-intro">The Seifukujitsu arts are Danzan Ryu's restorative techniques for particular conditions. Chuden Ichi learns #1 to 22 and #50; Chuden Ni takes #23 to 52 (Handbook 2.51). The catalog (1.5) gives #1 to 26 and #50 for Chuden Ichi and #27 to 52 for Chuden Ni, but 2.51 and the arts the handbook prints follow the split above. You practice them through the course, and at the end several are chosen for you to demonstrate, graded pass or fail (2.2). Nearly every art opens with General Circulation Therapy (GCT). The handbook keeps Professor Rickerts' original descriptions as heritage and notes some are outdated (2.49), so the summaries here are in our own words and carry the handbook's advice on when to refer a client to a medical professional. This is study material, not medical advice.</p>
      <div class="two-col arts">
        <div class="rail panel">
          <input class="search" id="art-q" type="search" placeholder="Search by number, name or condition" aria-label="Search the arts" autocomplete="off" autocapitalize="none" spellcheck="false">
          <div id="art-items" class="anat-list"></div>
        </div>
        <div class="panel anat-card" id="art-card"></div>
      </div>`;
    const render = (q = "") => {
      const ql = q.trim().toLowerCase();
      const shown = Atlas.ARTS.filter((a) => !ql || `#${a.n} ${a.n} ${a.jp} ${a.en} ${a.areas.join(" ")}`.toLowerCase().includes(ql));
      $("#art-items").innerHTML = shown.map((a) => `<button data-n="${a.n}" aria-pressed="${a.n === current}">#${a.n} ${esc(a.jp)}<small class="anat-sub">${esc(a.en)}</small></button>`).join("")
        || `<p class="muted">No art matches "${esc(q)}".</p>`;
    };
    $("#art-q").addEventListener("input", (e) => render(e.target.value));
    $("#art-items").addEventListener("click", (e) => {
      const b = e.target.closest("[data-n]");
      if (!b) return;
      show(Number(b.dataset.n));
      Atlas.setHash("art-" + b.dataset.n);
      if (window.matchMedia("(max-width: 800px)").matches) $("#art-card").scrollIntoView({ block: "start" });
    });
    render();
    show(current);
  };

  function show(n) {
    current = n;
    $("#art-items").querySelectorAll("[data-n]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.n) === n)));
    $("#art-card").innerHTML = Atlas.artFacts(byN[n]);
  }

  /** Open one art (deep link #art-<n>). */
  Atlas.artsGo = (n) => { if (byN[n]) show(n); };
})();
