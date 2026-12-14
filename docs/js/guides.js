/*
 * The Study guide view: each exam's handbook study guide (data/guides.js) as a list of topics
 * beside a panel for the picked topic. The panel shows the topic's handbook pages, the pages and
 * videos that teach it, and every review card that counts towards it, grouped by the section or
 * body region the card comes from. Test me hides the answers; Practice runs the cards one at a
 * time and rates each in your review (Atlas.progress). A topic counts as known when all its
 * cards are known.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const esc = (s) => Atlas.esc(s);
  let cur = Atlas.GUIDES[0].id;
  const picked = {};
  let testing = null;
  let run = null;

  /* The review cards a topic counts: every deck card whose key starts with one of its prefixes. */
  const cardsOf = (it) => Atlas.deck().filter((c) => it.cards.some((pre) => c.key.startsWith(pre)));
  const knownOf = (cards) => cards.filter((c) => Atlas.progress.known(c.key)).length;
  const topicKnown = (it) => { const cards = cardsOf(it); return knownOf(cards) === cards.length; };

  /**
   * A link to the study guide topics that the given review cards count towards, for the end of a
   * reading section: the reading pages are reference, and testing yourself happens here.
   */
  Atlas.studyLink = (keys) => {
    const hits = Atlas.GUIDES.flatMap((g) => g.items.filter((it) => keys.some((k) => it.cards.some((pre) => k.startsWith(pre)))).map((it) => [g, it]));
    if (!hits.length) return "";
    return `<p class="study-link">Test yourself on this in the study guide: ${hits.map(([g, it]) => `<a href="#sg-${esc(g.id)}~${esc(it.id)}">${esc(it.t)}</a>`).join(" · ")}</p>`;
  };

  /** How many of a guide's topics are known (every card known), for this view and Today. */
  Atlas.guideProgress = (g) => ({ done: g.items.filter(topicKnown).length, total: g.items.length });

  /* Where a card's facts are taught: its reading or DZRSI section, its muscle's body region, or its kind. */
  function groupOf(c) {
    const h = c.open.slice(1);
    if (h.startsWith("dz-")) {
      const s = [...Atlas.DZRSI.standards, ...Atlas.DZRSI.history].find((x) => x.id === h.slice(3));
      if (s) return { h: s.t, go: c.open };
    }
    if (/^(am|or|kt)-/.test(h)) {
      const r = Atlas.readingSections().find((x) => x.s.id === h.slice(3));
      if (r) return { h: r.s.t, go: c.open };
    }
    if (h.startsWith("m-")) {
      const id = decodeURIComponent(h.slice(2));
      const r = Atlas.MUSCLE_REGIONS.find((x) => x.areas.some((a) => Atlas.areaMuscles(a).includes(id)));
      if (r) return { h: r.n, go: `#r-${r.id}` };
    }
    return { h: c.kind, go: null };
  }

  function groups(cards) {
    const out = [];
    for (const c of cards) {
      const g = groupOf(c), have = out.find((x) => x.h === g.h);
      if (have) have.cards.push(c); else out.push({ ...g, cards: [c] });
    }
    return out;
  }

  const genBadge = (c) => (c.gen ? " " + Atlas.badge("general", c.gen === true ? "General anatomy" : c.gen, "Not from the course material") : "");
  const answer = (c) => c.facts.map(([l, v]) => `<span class="sg-fact">${l === "Answer" ? "" : `<b>${esc(l)}</b> `}${Atlas.ans(esc(v), l)}</span>`).join("");

  /** One card: its question, a source line (left out where it repeats the topic's own), and its answer. */
  function cardRow(c, topicRef) {
    const known = Atlas.progress.known(c.key), own = c.ref && c.ref.replace(/^Handbook /, "") !== topicRef;
    return `<li class="sg-card">
      <span class="sg-mark${known ? " on" : ""}" role="img" aria-label="${known ? "Known" : "Not known yet"}">${known ? "✓" : "·"}</span>
      <div class="sg-q"><b>${esc(c.title)}</b><span class="sg-meta">${own && c.sub ? esc(c.sub) : ""}${genBadge(c)}${own ? ` <span class="src">${esc(c.ref)}</span>` : ""}<a class="sg-open" href="${esc(c.open)}">Its page</a></span></div>
      <div class="sg-a">${answer(c)}</div></li>`;
  }

  function practiceHtml(it) {
    const c = run.cards[run.i], n = run.cards.length;
    if (!c) {
      const missed = n - run.got;
      return `<div class="sg-practice"><h4 class="rv-title">You got ${run.got} of ${n}.</h4>
        <p class="muted">${missed ? `${missed === 1 ? "The one" : `The ${missed}`} you missed come${missed === 1 ? "s" : ""} back in tomorrow's review. ` : ""}Cards you got wait in your review until they are due; a card counts as known once you have remembered it on two separate days.</p>
        <div class="rv-actions"><button class="btn ghost" type="button" data-sg="practice">Practice again</button><button class="btn" type="button" data-sg="stop">Back to the cards</button></div></div>`;
    }
    return `<div class="sg-practice">
      <div class="sg-run-head"><span class="muted">Card ${run.i + 1} of ${n} · ${esc(groupOf(c).h)}</span><button class="linkish" type="button" data-sg="stop">Stop</button></div>
      <div class="rv-track" aria-hidden="true"><span style="width:${Math.round((100 * run.i) / n)}%"></span></div>
      <h4 class="rv-title">${esc(c.title)}${genBadge(c)}</h4>${c.sub ? `<p class="muted rv-sub">${esc(c.sub)}</p>` : ""}
      <dl class="rv-facts">${c.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${run.shown ? esc(v) : '<span class="rv-blank" aria-label="Hidden until you show the answer"></span>'}</dd></div>`).join("")}</dl>
      ${run.shown ? `<p class="context-line">${esc(c.context || "")} ${c.ref ? `<span class="src">${esc(c.ref)}</span>` : ""} <a href="${esc(c.open)}">Open its page</a></p>` : ""}
      <div class="rv-actions">${run.shown
        ? '<button class="btn ghost" type="button" data-sg="miss">Missed it</button><button class="btn" type="button" data-sg="got">Got it</button>'
        : '<button class="btn" type="button" data-sg="show">Show the answer</button>'}</div></div>`;
  }

  function topicPanel(g, it) {
    const cards = cardsOf(it), known = knownOf(cards), gs = groups(cards);
    const body = run ? practiceHtml(it) : `
      <div class="sg-actions">
        <button class="btn" type="button" data-sg="practice">Practice these ${cards.length}</button>
        <button class="chip" type="button" data-sg="test" aria-pressed="${testing}">Test me</button>
        <span class="${known === cards.length ? "sg-done" : "muted"}">${known === cards.length ? `Known · all ${cards.length} cards` : `${known} of ${cards.length} cards known`}</span>
      </div>
      ${testing ? '<p class="muted sg-hint">Say each answer, then tap its bar to check.</p>' : ""}
      <div class="sg-cardlist${testing ? " tm-testing" : ""}">${gs.map((x) => `<section class="sg-group">
        ${gs.length > 1 ? `<h4 class="sg-group-h"><span>${esc(x.h)}</span>${x.go ? `<a href="${esc(x.go)}">Read this section</a>` : ""}</h4>` : ""}
        <ul>${x.cards.map((c) => cardRow(c, it.ref)).join("")}</ul></section>`).join("")}</div>`;
    return `<section class="panel sg-topic" id="sg-topic" aria-labelledby="sg-topic-h">
      <h3 id="sg-topic-h" tabindex="-1">${esc(it.t)}</h3>
      <div class="sg-meta"><span class="src">Handbook ${esc(it.ref)}</span>${it.go.map(([h, l]) => `<a href="#${esc(h)}">${esc(l)}</a>`).join("")}</div>
      ${body}</section>`;
  }

  function render() {
    const root = document.querySelector("#view-guides");
    const g = Atlas.GUIDES.find((x) => x.id === cur), p = Atlas.guideProgress(g);
    const allCards = [...new Set(g.items.flatMap(cardsOf))];
    if (!picked[cur]) picked[cur] = (g.items.find((it) => !topicKnown(it)) || g.items[0]).id;
    const it = g.items.find((x) => x.id === picked[cur]);
    if (testing === null) testing = Atlas.store.get("testme", false);
    root.innerHTML = `<div class="guides">
      <p class="view-intro">Each exam's study guide from the handbook, topic by topic. Pick a topic to see where to
        learn it and every review card that counts towards it; test yourself on them or practice them
        one at a time. A topic is known when all its cards are known, and the
        <a href="#review">Daily review</a> keeps bringing them back.</p>
      <div class="seg sg-tabs" role="group" aria-label="Study guide">${Atlas.GUIDES.map((x) =>
        `<button type="button" data-guide="${x.id}" aria-pressed="${x.id === cur}">${esc(x.n)}</button>`).join("")}</div>
      <div class="sg-head"><h2 id="sg-h">${esc(g.n)}</h2><span class="src">Study guide: ${esc(g.ref)}</span></div>
      <div class="sg-total"><div class="today-meter"><span style="width:${Math.round((p.done / p.total) * 100)}%"></span></div>
        <b>${p.done} of ${p.total}</b> <span class="muted">topics known · ${knownOf(allCards)} of ${allCards.length} cards</span></div>
      ${g.note ? `<p class="note-box">${esc(g.note)}</p>` : ""}
      <div class="sg-layout">
        <nav class="panel sg-topics" aria-label="Topics">${g.items.map((x) => {
          const cards = cardsOf(x), k = knownOf(cards);
          return `<button type="button" data-topic="${x.id}" aria-pressed="${x.id === it.id}">
            <span class="sg-topic-t">${esc(x.t)}</span>
            <span class="sg-topic-m"><span class="today-meter"><span style="width:${Math.round((100 * k) / cards.length)}%"></span></span><span>${k}/${cards.length}</span></span></button>`;
        }).join("")}</nav>
        ${topicPanel(g, it)}
      </div></div>`;
    root.querySelectorAll(".sg-cardlist .ans").forEach((a) => {
      a.setAttribute("role", testing ? "button" : "presentation");
      a.tabIndex = testing ? 0 : -1;
    });
  }

  function focusAfter(sel) {
    const el = document.querySelector(`#view-guides ${sel}`);
    if (el) el.focus({ preventScroll: true });
  }

  function onClick(e) {
    const tab = e.target.closest("[data-guide]");
    if (tab) { Atlas.go("guides", tab.dataset.guide); return; }
    const top = e.target.closest("[data-topic]");
    if (top) {
      picked[cur] = top.dataset.topic; run = null;
      Atlas.setHash(`sg-${cur}~${top.dataset.topic}`);
      render();
      const panel = document.querySelector("#sg-topic");
      if (panel.getBoundingClientRect().top > window.innerHeight * 0.6) panel.scrollIntoView({ block: "start" });
      focusAfter("#sg-topic-h");
      return;
    }
    const a = e.target.closest(".sg-cardlist.tm-testing .ans");
    if (a) { a.classList.add("shown"); a.setAttribute("role", "presentation"); return; }
    const b = e.target.closest("[data-sg]");
    if (!b) return;
    const g = Atlas.GUIDES.find((x) => x.id === cur), it = g.items.find((x) => x.id === picked[cur]);
    const act = b.dataset.sg;
    if (act === "test") testing = !testing;
    else if (act === "practice") run = { cards: cardsOf(it), i: 0, shown: false, got: 0 };
    else if (act === "stop") run = null;
    else if (act === "show") run.shown = true;
    else if (act === "got" || act === "miss") {
      /* Spacing makes a card known, so a remembered card moves on only when it is new or due. */
      const key = run.cards[run.i].key, rec = Atlas.progress.get(key);
      if (act === "miss" || !rec || rec.due <= Atlas.progress.today()) Atlas.progress.rate(key, act === "got");
      run.got += act === "got" ? 1 : 0; run.i += 1; run.shown = false;
    }
    render();
    focusAfter(act === "test" ? '[data-sg="test"]' : act === "stop" ? '[data-sg="practice"]' : ".sg-practice .btn:last-child");
  }

  Atlas.views.guides = function () {
    const root = document.querySelector("#view-guides");
    root.addEventListener("click", onClick);
    root.addEventListener("keydown", (e) => {
      const a = e.target.closest(".sg-cardlist.tm-testing .ans");
      if (a && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); a.click(); }
    });
  };
  /** Open guide `arg` ("history", or "history~okazaki" for one topic), or the one last open. */
  Atlas.guidesGo = (arg) => {
    const [id, topic] = String(arg || "").split("~");
    const g = Atlas.GUIDES.find((x) => x.id === id);
    if (g) {
      if (id !== cur) run = null;
      cur = id;
      if (topic && g.items.some((x) => x.id === topic)) { picked[cur] = topic; run = null; }
    }
    render();
  };
})();
