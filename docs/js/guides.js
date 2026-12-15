/*
 * The Study guide view: each exam's handbook study guide (data/guides.js) as a list of topics
 * beside a panel for the picked topic. The panel shows the topic's handbook pages, the pages and
 * videos that teach it, and every review card that counts towards it, grouped by the section or
 * body region the card comes from, with its answers.
 * Each guide's quiz is on the Quizzes page (study.js).
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const esc = (s) => Atlas.esc(s);
  let cur = Atlas.GUIDES[0].id;
  const picked = {};

  /* The review cards a topic counts: every deck card whose key starts with one of its prefixes. */
  const cardsOf = (it) => Atlas.deck().filter((c) => it.cards.some((pre) => c.key.startsWith(pre)));
  /* The cards Review asks (the kata steps are learned by doing them). */
  const testedOf = (it) => cardsOf(it).filter(Atlas.inReview);

  /**
   * A link to the study guide topics that the given review cards count towards, for the end of a
   * reading section: the reading pages are reference, and testing yourself happens here.
   */
  Atlas.studyLink = (keys) => {
    const hits = Atlas.GUIDES.flatMap((g) => g.items.filter((it) => keys.some((k) => it.cards.some((pre) => k.startsWith(pre)))).map((it) => [g, it]));
    if (!hits.length) return "";
    return `<p class="study-link">Test yourself on this in the study guide: ${hits.map(([g, it]) => `<a href="#sg-${esc(g.id)}~${esc(it.id)}">${esc(it.t)}</a>`).join(" · ")}</p>`;
  };

  /** The review cards a guide's quiz asks from: all of them, or one topic's. */
  Atlas.guideCards = (g, topic) => [...new Set(g.items.filter((it) => !topic || it.id === topic).flatMap(cardsOf))];
  /** The topics a guide's quiz can ask on their own, each with its id and name (t). */
  Atlas.guideTopics = (g) => g.items.filter((it) => testedOf(it).length).map((it) => ({ id: it.id, t: it.t }));
  /** The guide's topic that a review card counts towards. */
  Atlas.guideTopicOf = (g, card) => g.items.find((it) => it.cards.some((pre) => card.key.startsWith(pre)));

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
  /* A card's answer: plain text, or its named facts (Origin, Insertion, Action) as rows. */
  const answer = (c) => (c.facts.length === 1 && c.facts[0][0] === "Answer" ? `<p>${esc(c.facts[0][1])}</p>` : Atlas.glance(c.facts.map(([l, v]) => [esc(l), esc(v)])));

  /**
   * One card: its question, then its answer set off beneath. The question opens the card's own
   * page, unless that is the page its group's heading already links (group.go).
   */
  function cardRow(c, topicRef, group) {
    const own = c.ref && c.ref.replace(/^Handbook /, "") !== topicRef;
    const sub = own && c.sub && c.sub !== group.h ? esc(c.sub) : "", gen = genBadge(c);
    return `<li class="sg-card">
      <div class="sg-q">${c.open === group.go ? `<b>${esc(c.title)}</b>` : `<a href="${esc(c.open)}" title="Open its page"><b>${esc(c.title)}</b><span class="sg-go" aria-hidden="true">›</span></a>`}
        ${sub || gen ? `<span class="sg-meta">${sub}${gen}</span>` : ""}</div>
      <div class="sg-a">${answer(c)}${own ? `<span class="src">${esc(c.ref)}</span>` : ""}</div></li>`;
  }

  function topicPanel(g, it) {
    const cards = cardsOf(it), gs = groups(cards);
    const body = `
      ${testedOf(it).length ? "" : '<p class="muted">Learned by performing the kata, so Review doesn\'t ask these.</p>'}
      <div class="sg-cardlist">${gs.map((x) => `<section class="sg-group">
        ${gs.length > 1 || (x.go && !it.go.some(([h]) => "#" + h === x.go)) ? `<h4 class="sg-group-h"><span>${esc(x.h)}</span>${x.go ? `<a href="${esc(x.go)}">Read this section</a>` : ""}</h4>` : ""}
        <ul>${x.cards.map((c) => cardRow(c, it.ref, x)).join("")}</ul></section>`).join("")}</div>`;
    return `<section class="panel sg-topic" id="sg-topic" aria-labelledby="sg-topic-h">
      <h3 id="sg-topic-h" tabindex="-1">${esc(it.t)}</h3>
      <div class="sg-meta"><span class="src">Handbook ${esc(it.ref)}</span>${it.go.map(([h, l]) => `<a href="#${esc(h)}">${esc(l)}</a>`).join("")}</div>
      ${body}
      ${testedOf(it).length ? `<a class="btn ghost" href="#quiz-${g.id}~${it.id}">Quiz yourself on this topic</a>` : ""}</section>`;
  }

  function render() {
    const root = document.querySelector("#view-guides");
    const g = Atlas.GUIDES.find((x) => x.id === cur);
    if (!picked[cur]) picked[cur] = g.items[0].id;
    const it = g.items.find((x) => x.id === picked[cur]);
    root.innerHTML = `<div class="guides">
      <p class="view-intro">Each exam's study guide from the handbook, topic by topic. Pick a topic to see where to
        learn it and every review card that counts towards it, with the answers. The <a href="#review">Review</a> keeps
        bringing those cards back.</p>
      <div class="seg sg-tabs" role="group" aria-label="Study guide">${Atlas.GUIDES.map((x) =>
        `<button type="button" data-guide="${x.id}" aria-pressed="${x.id === cur}">${esc(x.n)}</button>`).join("")}</div>
      <div class="sg-head"><h2 id="sg-h">${esc(g.n)}</h2><span class="src">Study guide: ${esc(g.ref)}</span><a class="sg-quiz" href="#quiz-${g.id}">Quiz yourself on this guide</a></div>
      ${g.note ? `<p class="note-box">${esc(g.note)}</p>` : ""}
      <div class="sg-layout">
        <nav class="panel sg-topics" aria-label="Topics">${g.items.map((x) =>
          `<button type="button" data-topic="${x.id}" aria-pressed="${x.id === it.id}">${esc(x.t)}</button>`).join("")}</nav>
        ${topicPanel(g, it)}
      </div></div>`;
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
      picked[cur] = top.dataset.topic;
      Atlas.setHash(`sg-${cur}~${top.dataset.topic}`);
      render();
      const panel = document.querySelector("#sg-topic");
      if (panel.getBoundingClientRect().top > window.innerHeight * 0.6) panel.scrollIntoView({ block: "start" });
      focusAfter("#sg-topic-h");
      return;
    }
  }

  Atlas.views.guides = function () {
    document.querySelector("#view-guides").addEventListener("click", onClick);
  };
  /** Open guide `arg` ("history", or "history~okazaki" for one topic), or the one last open. */
  Atlas.guidesGo = (arg) => {
    const [id, topic] = String(arg || "").split("~");
    const g = Atlas.GUIDES.find((x) => x.id === id);
    if (g) {
      cur = id;
      if (topic && g.items.some((x) => x.id === topic)) picked[cur] = topic;
    }
    render();
  };
})();
