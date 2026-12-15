/*
 * The Study guide view: each exam's handbook study guide (data/guides.js) as a list of topics
 * beside a panel for the picked topic. The panel shows the topic's handbook pages, the pages and
 * videos that teach it, and every review card that counts towards it, grouped by the section or
 * body region the card comes from, with its answers. A quiz asks multiple-choice questions
 * from the whole guide (Atlas.Quiz, exam.js). A topic counts as known when all its cards are
 * known in your review (Atlas.progress).
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const esc = (s) => Atlas.esc(s);
  let cur = Atlas.GUIDES[0].id;
  const picked = {};
  let quiz = null;
  const QUIZ_LENGTH = 25;

  /* The review cards a topic counts: every deck card whose key starts with one of its prefixes. */
  const cardsOf = (it) => Atlas.deck().filter((c) => it.cards.some((pre) => c.key.startsWith(pre)));
  /* Only the cards Review asks can become known (the kata steps are learned by doing them). */
  const testedOf = (it) => cardsOf(it).filter(Atlas.inReview);
  const knownOf = (cards) => cards.filter((c) => Atlas.progress.known(c.key)).length;
  const topicKnown = (it) => { const cards = testedOf(it); return knownOf(cards) === cards.length; };

  /**
   * A link to the study guide topics that the given review cards count towards, for the end of a
   * reading section: the reading pages are reference, and testing yourself happens here.
   */
  Atlas.studyLink = (keys) => {
    const hits = Atlas.GUIDES.flatMap((g) => g.items.filter((it) => keys.some((k) => it.cards.some((pre) => k.startsWith(pre)))).map((it) => [g, it]));
    if (!hits.length) return "";
    return `<p class="study-link">Test yourself on this in the study guide: ${hits.map(([g, it]) => `<a href="#sg-${esc(g.id)}~${esc(it.id)}">${esc(it.t)}</a>`).join(" · ")}</p>`;
  };

  /** How many of a guide's topics are known (every card known), for this view and Home. */
  /** A guide's progress: its topics known of those the review tests, and its review cards known. */
  Atlas.guideProgress = (g) => {
    const items = g.items.filter((it) => testedOf(it).length), cards = [...new Set(items.flatMap(testedOf))];
    return { done: items.filter(topicKnown).length, total: items.length, known: knownOf(cards), cards: cards.length };
  };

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

  function topicPanel(g, it) {
    const cards = cardsOf(it), tested = testedOf(it), known = knownOf(tested), gs = groups(cards);
    const body = `
      ${tested.length ? `<p class="${known === tested.length ? "sg-done" : "muted"}">${known === tested.length ? `Known · all ${tested.length} cards` : `${known} of ${tested.length} cards known`}</p>` : '<p class="muted">Learned by performing the kata, so Review doesn\'t ask these.</p>'}
      <div class="sg-cardlist">${gs.map((x) => `<section class="sg-group">
        ${gs.length > 1 ? `<h4 class="sg-group-h"><span>${esc(x.h)}</span>${x.go ? `<a href="${esc(x.go)}">Read this section</a>` : ""}</h4>` : ""}
        <ul>${x.cards.map((c) => cardRow(c, it.ref)).join("")}</ul></section>`).join("")}</div>`;
    return `<section class="panel sg-topic" id="sg-topic" aria-labelledby="sg-topic-h">
      <h3 id="sg-topic-h" tabindex="-1">${esc(it.t)}</h3>
      <div class="sg-meta"><span class="src">Handbook ${esc(it.ref)}</span>${it.go.map(([h, l]) => `<a href="#${esc(h)}">${esc(l)}</a>`).join("")}</div>
      ${body}</section>`;
  }

  function render() {
    const root = document.querySelector("#view-guides");
    if (quiz) { quiz.render(); return; }
    const g = Atlas.GUIDES.find((x) => x.id === cur), p = Atlas.guideProgress(g);
    const allCards = [...new Set(g.items.flatMap(testedOf))];
    if (!picked[cur]) picked[cur] = (g.items.find((it) => testedOf(it).length && !topicKnown(it)) || g.items[0]).id;
    const it = g.items.find((x) => x.id === picked[cur]);
    root.innerHTML = `<div class="guides">
      <p class="view-intro">Each exam's study guide from the handbook, topic by topic. Pick a topic to see where to
        learn it and every review card that counts towards it, with the answers. Quiz yourself on the
        whole guide when you're ready. A topic is known when all its cards are known, and the
        <a href="#review">Review</a> keeps bringing them back.</p>
      <div class="seg sg-tabs" role="group" aria-label="Study guide">${Atlas.GUIDES.map((x) =>
        `<button type="button" data-guide="${x.id}" aria-pressed="${x.id === cur}">${esc(x.n)}</button>`).join("")}</div>
      <div class="sg-head"><h2 id="sg-h">${esc(g.n)}</h2><span class="src">Study guide: ${esc(g.ref)}</span>
        <button class="btn sg-quiz" type="button" data-sg="quiz">Quiz on the whole guide</button></div>
      <div class="sg-total"><div class="today-meter"><span style="width:${Math.round((p.done / p.total) * 100)}%"></span></div>
        <b>${p.done} of ${p.total}</b> <span class="muted">topics known · ${knownOf(allCards)} of ${allCards.length} cards</span></div>
      ${g.note ? `<p class="note-box">${esc(g.note)}</p>` : ""}
      <div class="sg-layout">
        <nav class="panel sg-topics" aria-label="Topics">${g.items.map((x) => {
          const cards = testedOf(x), k = knownOf(cards);
          return `<button type="button" data-topic="${x.id}" aria-pressed="${x.id === it.id}">
            <span class="sg-topic-t">${esc(x.t)}</span>
            ${cards.length ? `<span class="sg-topic-m"><span class="today-meter"><span style="width:${Math.round((100 * k) / cards.length)}%"></span></span><span>${k}/${cards.length}</span></span>` : ""}</button>`;
        }).join("")}</nav>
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
    const b = e.target.closest('[data-sg="quiz"]');
    if (b) startQuiz(Atlas.GUIDES.find((x) => x.id === cur));
  }

  /* Multiple-choice questions on every topic of guide g, run in place of the guide. */
  function startQuiz(g) {
    const root = () => document.querySelector("#view-guides");
    quiz = Atlas.Quiz({
      el: root, title: `${g.n} study guide`, qs: Atlas.quizQuestions([...new Set(g.items.flatMap(cardsOf))], QUIZ_LENGTH), again: "Back to the guide",
      onFinish: () => {},
      onQuit: () => { quiz = null; render(); focusAfter('[data-sg="quiz"]'); },
    });
    render();
    root().scrollIntoView({ block: "start" });
    focusAfter(".quiz-q");
  }

  Atlas.views.guides = function () {
    const root = document.querySelector("#view-guides");
    root.addEventListener("click", (e) => { if (!(quiz && quiz.click(e))) onClick(e); });
  };
  /** Open the first study guide of exam `exam` (an Atlas.NAV Learn group's name) with a quiz on all of its guides. */
  /** Open study guide `id` with its whole-guide quiz under way, as Home's Quiz buttons do. */
  Atlas.guideQuiz = (id) => {
    const g = Atlas.GUIDES.find((x) => x.id === id);
    Atlas.go("guides", id);
    startQuiz(g);
  };
  /** Open guide `arg` ("history", or "history~okazaki" for one topic), or the one last open. */
  Atlas.guidesGo = (arg) => {
    const [id, topic] = String(arg || "").split("~");
    const g = Atlas.GUIDES.find((x) => x.id === id);
    quiz = null;
    if (g) {
      cur = id;
      if (topic && g.items.some((x) => x.id === topic)) picked[cur] = topic;
    }
    render();
  };
})();
