/*
 * The Study guide checklists view: each exam's handbook study guide (data/guides.js) as a list
 * of topics to tick off. A tick is your own judgment that you know the topic; topics with
 * review cards also show how many of those cards you know. Ticks are kept with the rest of
 * your progress (Atlas.progress), so they are saved and opened with it. A topic whose cards are
 * all known suggests a tick, but only you tick it.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const esc = (s) => Atlas.esc(s);
  let cur = Atlas.GUIDES[0].id;

  const key = (g, it) => `sg:${g.id}:${it.id}`;
  /* The review cards a topic counts: every deck card whose key starts with one of its prefixes. */
  const cardsOf = (it) => (it.cards ? Atlas.deck().filter((c) => it.cards.some((pre) => c.key.startsWith(pre))) : []);

  /** How many of a guide's topics are ticked, for this view and Today. */
  Atlas.guideProgress = (g) => ({ done: g.items.filter((it) => Atlas.progress.checked(key(g, it))).length, total: g.items.length });

  function item(g, it) {
    const k = key(g, it), on = Atlas.progress.checked(k), cards = cardsOf(it);
    const known = cards.filter((c) => Atlas.progress.known(c.key)).length;
    return `<li class="sg-item${on ? " done" : ""}">
      <input type="checkbox" id="${esc(k)}" data-check="${esc(k)}"${on ? " checked" : ""}>
      <div><label for="${esc(k)}">${esc(it.t)}</label>
        <div class="sg-meta"><span class="src">Handbook ${esc(it.ref)}</span>${it.go.map(([h, l]) => `<a href="#${esc(h)}">${esc(l)}</a>`).join("")}</div>
        ${cards.length ? `<div class="sg-cards"><div class="today-meter"><span style="width:${Math.round((known / cards.length) * 100)}%"></span></div>
          <span class="muted">${known} of ${cards.length} review card${cards.length > 1 ? "s" : ""} known</span></div>` : ""}
        ${!on && cards.length && known === cards.length ? `<p class="sg-ready">Ready to tick? You know all its review cards; tick it if you can also explain it.</p>` : ""}
      </div></li>`;
  }

  function render() {
    const root = document.querySelector("#view-guides");
    const g = Atlas.GUIDES.find((x) => x.id === cur), p = Atlas.guideProgress(g);
    root.innerHTML = `<div class="guides">
      <p class="view-intro">Each exam's study guide from the handbook, as a checklist. Tick a topic when you can explain it
        without looking. Topics with review cards also show how many of those you know; the
        <a href="#review">Daily review</a> brings them back.</p>
      <div class="seg sg-tabs" role="group" aria-label="Study guide">${Atlas.GUIDES.map((x) =>
        `<button type="button" data-guide="${x.id}" aria-pressed="${x.id === cur}">${esc(x.n)}</button>`).join("")}</div>
      <section class="panel sg-panel" aria-labelledby="sg-h">
        <div class="sg-head"><h2 id="sg-h">${esc(g.n)}</h2><span class="src">Study guide: ${esc(g.ref)}</span></div>
        <div class="sg-total"><div class="today-meter"><span style="width:${Math.round((p.done / p.total) * 100)}%"></span></div>
          <b>${p.done} of ${p.total}</b> <span class="muted">topics ticked</span></div>
        ${g.note ? `<p class="note-box">${esc(g.note)}</p>` : ""}
        <ul class="sg-list">${g.items.map((it) => item(g, it)).join("")}</ul>
      </section></div>`;
  }

  Atlas.views.guides = function () {
    const root = document.querySelector("#view-guides");
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-guide]");
      if (b) Atlas.go("guides", b.dataset.guide);
    });
    root.addEventListener("change", (e) => {
      const c = e.target.closest("[data-check]");
      if (!c) return;
      Atlas.progress.check(c.dataset.check, c.checked);
      render();
      document.getElementById(c.dataset.check).focus();
    });
  };
  /** Open guide `id`, or the one last open when there is none. */
  Atlas.guidesGo = (id) => {
    if (id && Atlas.GUIDES.some((g) => g.id === id)) cur = id;
    render();
  };
})();
