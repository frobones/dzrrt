/*
 * Practice exams: a mock of each of the three written exams (Handbook 1.10-1.11), built from
 * the review deck as multiple-choice questions. Answers stay hidden until you finish; then the
 * page scores you against the pass marks (each exam at least 70%, the three averaging 75%) and
 * lists what you missed, which you can send to the Daily review.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const esc = (s) => Atlas.esc(s);
  /* The written exams and the deck exams each one draws on (1.11: the DZRSI written exam includes DZRRT Applications). */
  Atlas.WRITTEN_EXAMS = [
    { id: "dzrsi", n: "DZRSI Written Exam", what: "Standards of Practice, AJJF and DZRSI History, and DZRRT Applications", decks: ["Standards and History", "Kata and arts"] },
    { id: "asian", n: "Asian Medicine and DZRRT", what: "TCM theory, the Chuden Ichi additions, points, channels and treatments", decks: ["Asian Medicine"] },
    { id: "anatomy", n: "Anatomy and Physiology", what: "Bones, muscles, joints, organs and body terms", decks: ["Anatomy"] },
  ];
  const PASS_EACH = 70, PASS_AVERAGE = 75, LENGTHS = [10, 25, 50], LONGEST = 200;
  /** The written exams' pass marks (Handbook 1.10-1.11), which Daily review grades a session against too. */
  Atlas.PASS_MARKS = { each: PASS_EACH, average: PASS_AVERAGE };

  /* An answer too long to read as an option is skipped. */
  const usable = (v) => v && v.length <= LONGEST;
  const shuffle = (a, rand) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /*
   * A wrong option has to look like the right one, or its shape gives the answer away: as many
   * parts split at semicolons (one per blank in "Bu uses ___; Xie uses ___"), and the nearest in
   * length. A question whose right answer is still far longer or shorter than every wrong
   * option is not asked (tools/site/check.mjs holds written wrong answers to the same rule).
   */
  const STANDS_OUT = 1.6, SHORT = 24, NEAREST = 6;
  const parts = (v) => v.split(/;\s*/).length;
  const standsOut = (right, wrong) => {
    const lens = wrong.map((w) => w.length), most = Math.max(...lens), least = Math.min(...lens);
    return (right.length > SHORT && right.length > STANDS_OUT * most) || (least > SHORT && right.length * STANDS_OUT < least);
  };
  const lengthGap = (v, right) => Math.abs(Math.log(v.length / right.length));
  /*
   * Topic words: a word of four letters or more, cut to its first five letters so "digestion"
   * and "digestive" match; one that begins another matches it too ("ulna" and "ulnar"). A right answer that repeats a word of its own card's name, when no
   * wrong option does, gives itself away; a wrong option that names its own card's topic
   * ("tight muscles in the neck" for a low back question) is plainly wrong, so it isn't borrowed.
   */
  const words = (s) => (s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().match(/[a-z0-9]{4,}/g) || []).map((w) => w.slice(0, 5));
  const same = (a, b) => a.startsWith(b) || b.startsWith(a);
  const shares = (list, v) => words(v).some((w) => list.some((t) => same(w, t)));
  const named = (c) => [...words(c.title), ...words(c.sub)];
  const givesAway = (c, right, wrong) => shares(named(c), right) && !wrong.some((w) => shares(named(c), w));
  const namesItsTopic = (o, v, c) => shares(words(o.title).filter((w) => !named(c).some((t) => same(w, t))), v);

  /*
   * One fact of card c as a question, its options drawn from the cards of its written exam, or
   * null when it can't be asked fairly. A fact is asked as itself: its wrong options are the
   * card's own written ones (`wrong`, by fact label) when it has them; otherwise the same fact
   * from other cards of the same kind, first from its neighbourhood (`near`, else the same
   * `sub`), leaving out any that name their own card's topic, and picked among those nearest
   * the right answer's shape. A body term's fact is asked the other way: its definition, with
   * the section's other terms as wrong options. A fact the title gives away (`notAsked`), or an
   * answer that gives itself away, is not asked.
   */
  const examOf = (c) => Atlas.WRITTEN_EXAMS.find((e) => e.decks.includes(c.exam));
  const deckOf = (exam) => Atlas.deck().filter((o) => exam.decks.includes(o.exam));
  const examCards = (c) => deckOf(examOf(c));
  function asFact(cards, c, label, right, rand) {
    if (!usable(right) || (c.notAsked || []).includes(label)) return null;
    const ask = label === "Answer" ? c.title : `${c.title}: ${label}?`, asked = label === "Answer" ? c.title : `${c.title}: ${label}`;
    const note = label === "Answer" ? "" : c.sub;
    const own = c.wrong && c.wrong[label];
    if (own) return { label, right, wrong: shuffle([...own], rand).slice(0, 3), ask, note, asked };
    const hood = (o) => o.near || o.sub;
    const pool = (close) => [...new Set(cards.filter((o) => o !== c && o.kind === c.kind && (!close || hood(o) === hood(c)))
      .flatMap((o) => o.facts.filter(([k, v]) => k === label && usable(v) && v !== right && parts(v) === parts(right) && !namesItsTopic(o, v, c))
        .map(([, v]) => v)))];
    let wrong = pool(true);
    if (wrong.length < 3) wrong = pool(false);
    if (wrong.length < 3) return null;
    wrong = pick(wrong, right, rand);
    if (standsOut(right, wrong) || givesAway(c, right, wrong)) return null;
    return { label, right, wrong, ask, note, asked };
  }
  function asTerm(cards, c, label, def, rand) {
    /* The section's terms: labels that only one card uses ("Who does it" and "Meaning" are not terms). */
    const labels = cards.filter((o) => o.kind === c.kind && o.sub === c.sub).flatMap((o) => o.facts.map(([k]) => k));
    const terms = labels.filter((k) => labels.indexOf(k) === labels.lastIndexOf(k));
    if (c.kind !== "Body term" || !usable(def) || (c.notAsked || []).includes(label) || def.toLowerCase().includes(label.toLowerCase()) || !terms.includes(label)) return null;
    const wrong = pick(terms.filter((t) => t !== label), label, rand);
    if (wrong.length < 3 || standsOut(label, wrong)) return null;
    return { label, right: label, wrong, ask: `Which term means this? ${def}`, note: c.sub, asked: def };
  }
  const pick = (list, right, rand) => shuffle(list.sort((a, b) => lengthGap(a, right) - lengthGap(b, right)).slice(0, NEAREST), rand).slice(0, 3);
  const withOpts = (q, rand) => q && { ...q, opts: shuffle([q.right, ...q.wrong], rand) };

  /**
   * One fact of a deck card as a multiple-choice question ({ label, right, wrong, opts, ask,
   * note, asked }), or null; Daily review asks new cards this way.
   */
  Atlas.factQuestion = (c, label, rand = Math.random) => {
    const cards = examCards(c), v = c.facts.find(([k]) => k === label)[1];
    return withOpts(asFact(cards, c, label, v, rand) || asTerm(cards, c, label, v, rand), rand);
  };

  /**
   * Multiple-choice questions from the given deck cards, one fact of a card each (see asFact and
   * asTerm), with wrong options from each card's written exam. Returns as many as the cards
   * allow, up to n, each with its question (`ask`), the line under it (`note`) and how the
   * results list names it (`asked`).
   */
  Atlas.quizQuestions = function (cards, n, rand = Math.random) {
    const pools = new Map(Atlas.WRITTEN_EXAMS.map((e) => [e, deckOf(e)]));
    const out = [];
    for (const c of shuffle([...cards], rand)) {
      if (out.length >= n) break;
      const pool = pools.get(examOf(c)), choices = shuffle([...c.facts], rand);
      const q = choices.reduce((found, [label, v]) => found || asFact(pool, c, label, v, rand), null)
        || choices.reduce((found, [label, v]) => found || asTerm(pool, c, label, v, rand), null);
      if (q) out.push({ card: c, ...withOpts(q, rand) });
    }
    return out;
  };
  /** Multiple-choice questions for one written exam (Atlas.quizQuestions over its cards). */
  Atlas.examQuestions = (examId, n, rand = Math.random) => Atlas.quizQuestions(deckOf(Atlas.WRITTEN_EXAMS.find((e) => e.id === examId)), n, rand);

  /** Whether the latest scores pass: every exam at least 70%, and the three averaging 75%. */
  Atlas.examVerdict = function (scores) {
    const done = scores.filter((s) => s !== undefined);
    if (done.length < scores.length) return null;
    const avg = Math.round(done.reduce((a, b) => a + b, 0) / done.length);
    return { avg, pass: done.every((s) => s >= PASS_EACH) && avg >= PASS_AVERAGE };
  };

  /**
   * A multiple-choice quiz drawn into el(): one question at a time with Back and Next, nothing
   * marked until you finish, then the score against the 70% mark and what you missed, which you
   * can send to the Daily review. The Practice exams and the study guides' quizzes both run on
   * it. title names it; onFinish(pct) records the score; extra() adds html under the result;
   * again is the label of the button that, like Quit, calls onQuit().
   */
  Atlas.Quiz = function ({ el, title, qs, again, onFinish, onQuit, extra }) {
    const S = { i: 0, picks: qs.map(() => undefined), done: false };
    const rightCount = () => qs.filter((q, i) => q.opts[S.picks[i]] === q.right).length;
    function question() {
      const q = qs[S.i], left = S.picks.filter((p) => p === undefined).length;
      return `<div class="ex-wrap"><div class="panel quiz-card ex-q">
        <p class="eyebrow">${esc(title)} · question ${S.i + 1} of ${qs.length}</p>
        <div class="quiz-q" tabindex="-1">${esc(q.ask)}</div>${q.note ? `<p class="muted">${esc(q.note)}</p>` : ""}
        <div class="options" role="group" aria-label="Choices">${q.opts.map((o, i) =>
          `<button type="button" data-ex-pick="${i}" aria-pressed="${S.picks[S.i] === i}" class="${S.picks[S.i] === i ? "picked" : ""}">${esc(o)}</button>`).join("")}</div>
        <div class="rv-actions">
          <button class="btn ghost" type="button" data-ex-nav="-1" ${S.i === 0 ? "disabled" : ""}>Back</button>
          ${S.i < qs.length - 1 ? `<button class="btn" type="button" data-ex-nav="1">Next</button>` : ""}
          <button class="btn ${S.i === qs.length - 1 ? "" : "ghost"}" type="button" data-ex-finish>Finish${left ? ` (${left} unanswered)` : ""}</button>
          <button class="btn ghost" type="button" data-ex-quit>Quit</button>
        </div>
      </div></div>`;
    }
    function result() {
      const right = rightCount(), pct = Math.round((100 * right) / qs.length);
      const missed = qs.map((q, i) => ({ q, pick: q.opts[S.picks[i]] })).filter((m) => m.pick !== m.q.right);
      return `<div class="ex-wrap">
        <div class="panel ex-result"><p class="eyebrow">${esc(title)}</p>
          <div class="score" tabindex="-1"><div><b>${pct}%</b>score</div><div><b>${right}/${qs.length}</b>right</div></div>
          <p>${pct >= PASS_EACH ? `${Atlas.badge("course", "Pass")} At least 70%, the minimum for each written exam.` : `<span class="ex-fail">Below 70%</span>, the minimum for each written exam.`}</p>
          <div class="chips"><button class="btn" type="button" data-ex-quit>${esc(again)}</button>
            ${missed.length ? `<button class="btn ghost" type="button" data-ex-review>Add the ${missed.length} you missed to your review</button>` : ""}</div>
          <p class="rv-io-msg" id="ex-msg" role="status"></p>
        </div>
        ${missed.length ? `<div class="panel ex-missed"><h3>What you missed</h3><ol>${missed.map(({ q, pick }) => `<li>
          <p><b>${esc(q.asked)}</b></p>
          <p>Right answer: ${esc(q.right)}</p>
          <p class="muted">${pick === undefined ? "Not answered" : `Your answer: ${esc(pick)}`}</p>
          <p class="context-line">${q.card.ref ? `<span class="src">${esc(q.card.ref)}</span> ` : ""}<a href="${q.card.open}">Open its page</a></p></li>`).join("")}</ol></div>` : ""}
        ${extra ? extra() : ""}
      </div>`;
    }
    function render() { el().innerHTML = S.done ? result() : question(); }
    /** Handle a click inside the quiz; false when it wasn't one of the quiz's buttons. */
    function click(e) {
      const t = e.target.closest("button");
      if (!t) return false;
      const d = t.dataset;
      if (d.exPick) S.picks[S.i] = Number(d.exPick);
      else if (d.exNav) S.i += Number(d.exNav);
      else if ("exFinish" in d) { S.done = true; onFinish(Math.round((100 * rightCount()) / qs.length)); }
      else if ("exQuit" in d) { onQuit(); return true; }
      else if ("exReview" in d) {
        const keys = [...new Set(qs.filter((q, i) => q.opts[S.picks[i]] !== q.right).map((q) => q.card.key))];
        keys.forEach((k) => Atlas.progress.rate(k, false));
        t.disabled = true;
        el().querySelector("#ex-msg").textContent = `Added. ${keys.length === 1 ? "It comes" : "They come"} back in tomorrow's review.`;
        return true;
      } else return false;
      render();
      if (d.exNav || "exFinish" in d) el().scrollIntoView({ block: "start" });
      /* The screen is rebuilt, so put focus back where a keyboard or screen reader user expects it. */
      const f = el().querySelector(d.exPick ? `[data-ex-pick="${d.exPick}"]` : d.exNav ? ".quiz-q" : ".ex-result .score");
      if (f) f.focus({ preventScroll: true });
      return true;
    }
    return { render, click, finished: () => S.done };
  };

  const S = { run: null, len: 25 };
  const $ = (sel) => document.querySelector(sel);
  const root = () => $("#view-exam");
  const latest = (id) => (Atlas.progress.exam(id) || {}).pct;

  function scoreboard() {
    const scores = Atlas.WRITTEN_EXAMS.map((e) => latest(e.id)), v = Atlas.examVerdict(scores);
    return `<div class="panel ex-board">
      <h3>Your latest scores</h3>
      <table class="ex-table"><tbody>${Atlas.WRITTEN_EXAMS.map((e, i) => `<tr><th scope="row">${esc(e.n)}</th>
        <td>${scores[i] === undefined ? '<span class="muted">Not taken</span>' : `${scores[i]}% ${scores[i] >= PASS_EACH ? Atlas.badge("course", "Pass") : '<span class="ex-fail">Below 70%</span>'}`}</td></tr>`).join("")}
        <tr class="ex-avg"><th scope="row">Average</th><td>${v ? `${v.avg}% ${v.pass ? Atlas.badge("course", "Would pass") : '<span class="ex-fail">Would not pass</span>'}` : '<span class="muted">Take all three to see it</span>'}</td></tr>
      </tbody></table>
      <p class="muted">The real rule: each written exam at least 70%, and the three averaging at least 75%. <span class="src">Handbook 1.10-1.11</span></p>
    </div>`;
  }

  function startScreen() {
    return `<div class="ex-wrap">
      <p class="view-intro">A practice run of each written exam. Questions come from the review cards, in a random mix. You won't see whether you're right until you finish; then you get your score and the ones you missed. Handbook 1.10 speaks of five final written exams, but 1.11 lists only these three.</p>
      <div class="chips ex-len" role="group" aria-label="Number of questions"><span class="muted">Questions:</span>${LENGTHS.map((n) =>
        `<button class="chip" type="button" data-ex-len="${n}" aria-pressed="${n === S.len}">${n}</button>`).join("")}</div>
      <div class="ex-start">${Atlas.WRITTEN_EXAMS.map((e) => `<div class="panel ex-pick">
        <h3>${esc(e.n)}</h3><p class="muted">${esc(e.what)}</p>
        ${latest(e.id) !== undefined ? `<p>Last time: <b>${latest(e.id)}%</b> <span class="muted">on ${esc(Atlas.progress.exam(e.id).day)}</span></p>` : ""}
        <button class="btn" type="button" data-ex-start="${e.id}">Start</button></div>`).join("")}</div>
      ${scoreboard()}
    </div>`;
  }

  function render() {
    if (S.run) S.run.render(); else root().innerHTML = startScreen();
  }

  function onClick(e) {
    if (S.run && S.run.click(e)) return;
    const t = e.target.closest("button");
    if (!t) return;
    const d = t.dataset;
    if (d.exLen) S.len = Number(d.exLen);
    else if (d.exStart) {
      const exam = Atlas.WRITTEN_EXAMS.find((x) => x.id === d.exStart);
      S.run = Atlas.Quiz({
        el: root, title: exam.n, qs: Atlas.examQuestions(exam.id, S.len), again: "Another practice exam", extra: scoreboard,
        onFinish: (pct) => Atlas.progress.recordExam(exam.id, pct),
        onQuit: () => { S.run = null; render(); const b = root().querySelector("[data-ex-start]"); if (b) b.focus({ preventScroll: true }); },
      });
    } else return;
    render();
    if (d.exStart) { root().scrollIntoView({ block: "start" }); root().querySelector(".quiz-q").focus({ preventScroll: true }); }
    else root().querySelector(`[data-ex-len="${d.exLen}"]`).focus({ preventScroll: true });
  }

  Atlas.views.exam = function () { root().addEventListener("click", onClick); };
  /* Each visit opens on the exam list, unless an exam is under way. */
  Atlas.examRefresh = () => { if (S.run && S.run.finished()) S.run = null; render(); };
})();
