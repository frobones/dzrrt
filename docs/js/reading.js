/*
 * The reading pages: Asian Medicine foundations and Chuden Ichi additions (data/asian.js),
 * Organs and systems (data/organs.js) and The kata in theory (data/kata-theory.js). Each page
 * lists its sections beside the open one; a section shows what to know, its video chapter and
 * related pages, and a link to the study guide topics its review cards count towards.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const esc = (s) => Atlas.esc(s);
  /**
   * Each reading page: its data, the prefix of its deep links (#am-<section>) and review card keys
   * (am:<card>), and the exam its cards count towards.
   */
  Atlas.READING = {
    foundations: { data: Atlas.ASIAN.foundations, pre: "am", exam: "Asian Medicine", kind: "Foundations", general: "General TCM" },
    chuden: { data: Atlas.ASIAN.chuden, pre: "am", exam: "Asian Medicine", kind: "Chuden Ichi", general: "General TCM" },
    organs: { data: Atlas.ORGANS, pre: "or", exam: "Anatomy", kind: "Organs and systems" },
    katatheory: { data: Atlas.KATA_THEORY, pre: "kt", exam: "Kata and arts", kind: "Kata in theory" },
  };
  const PAGES = Object.keys(Atlas.READING);
  const open = Object.fromEntries(PAGES.map((p) => [p, Atlas.READING[p].data.sections[0].id]));

  /** The reading page a deep link such as "am-qi" opens, or null when it names no section. */
  Atlas.readingPageOf = (hash) => PAGES.find((p) => {
    const R = Atlas.READING[p];
    return hash.startsWith(R.pre + "-") && R.data.sections.some((s) => s.id === hash.slice(R.pre.length + 1));
  }) || null;
  /** A section's source: a bare label like "3.58" is a handbook page; other sources (slides, Netter plates) name themselves. */
  Atlas.readingRef = (ref) => (/^\d/.test(ref) ? "Handbook " + ref : ref);
  /** The deep link prefixes the reading pages use, for the router. */
  Atlas.readingPrefixes = [...new Set(PAGES.map((p) => Atlas.READING[p].pre + "-"))];

  function genBadge(R) {
    const label = R.general || "General anatomy";
    return Atlas.badge("general", label, label + " knowledge, not from the course material");
  }

  function section(R, s) {
    const links = [...(s.watch ? [s.watch] : []), ...(s.see || [])];
    const gen = genBadge(R);
    /* The organs this section covers, each a link to it on the 3D body. */
    const organs = R.data === Atlas.ORGANS ? Atlas.ORGAN_LIST.filter((o) => o.sec === s.id) : [];
    return `<article class="panel am-card" aria-labelledby="am-h-${R.pre}-${s.id}">
      <span class="eyebrow">${esc(Atlas.readingRef(s.ref))}</span>
      <h2 id="am-h-${R.pre}-${s.id}">${esc(s.t)}</h2>
      <p class="am-lead">${esc(s.lead)}</p>
      ${s.fig ? Atlas.figure(s.fig) : ""}
      ${s.why ? `<p class="am-why"><b>${esc(s.why[0])}</b> ${esc(s.why[1])}</p>` : ""}
      ${Atlas.groupsHtml(s.groups, `${R.pre}-${s.id}`, gen)}
      ${s.note ? `<div class="note-box">${Atlas.badge("course", "Source note")} ${esc(s.note)}</div>` : ""}
      ${organs.length ? Atlas.linkRows([["On the body", organs.map((o) => `<a class="chip" href="#organ-${o.id}">${esc(o.n)}</a>`).join("")]]) : ""}
      ${links.length ? `<div class="chips">${links.map(([h, l], i) => `<a class="chip" href="#${esc(h)}">${i === 0 && s.watch ? "▶ " : ""}${esc(l)}</a>`).join("")}</div>` : ""}
      ${Atlas.studyLink(s.cards.map((c) => R.pre + ":" + c.id))}
    </article>`;
  }

  function render(page) {
    const R = Atlas.READING[page], P = R.data, s = P.sections.find((x) => x.id === open[page]);
    document.querySelector("#view-" + page).innerHTML = `<div class="cases">
      <p class="view-intro">${esc(P.lead)} <span class="src">${esc(P.ref)}</span></p>
      ${P.note ? `<p class="muted am-note">${esc(P.note)}</p>` : ""}
      <div class="cases-split">
        <nav class="panel cases-list" aria-label="Sections"><ol>${P.sections.map((x) =>
          `<li><button type="button" data-am="${x.id}" aria-current="${x.id === s.id}"><b>${esc(x.t)}</b><span class="muted">${esc(Atlas.readingRef(x.ref))}</span></button></li>`).join("")}</ol></nav>
        ${section(R, s)}
      </div></div>`;
  }

  document.addEventListener("scopechange", () => PAGES.forEach((page) => {
    if (document.querySelector("#view-" + page).innerHTML) render(page);
  }));
  PAGES.forEach((page) => {
    Atlas.views[page] = function () {
      document.querySelector("#view-" + page).addEventListener("click", (e) => {
        const b = e.target.closest("[data-am]");
        if (b && b.dataset.am !== open[page]) Atlas.go(page, b.dataset.am);
      });
    };
  });
  /** Show section `id` on reading page `page`, or the section already open when there is none. */
  Atlas.readingGo = (page, id) => {
    if (id && Atlas.READING[page].data.sections.some((s) => s.id === id)) open[page] = id;
    render(page);
  };
  /** Every reading page section, with the page it is on: for Home, search and the review deck. */
  Atlas.readingSections = () => PAGES.flatMap((page) => Atlas.READING[page].data.sections.map((s) => ({ page, s, R: Atlas.READING[page] })));
})();
