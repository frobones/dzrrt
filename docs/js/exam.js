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
  /* The written exams and the deck exams each one draws on (1.11: the DZRSI exam includes DZRRT Applications). */
  Atlas.WRITTEN_EXAMS = [
    { id: "dzrsi", n: "DZRSI Written Exam", what: "Standards of Practice, AJJF and DZRSI History, and DZRRT Applications", decks: ["DZRSI exam", "Kata and arts"] },
    { id: "asian", n: "Asian Medicine and DZRRT", what: "TCM theory, the Chuden Ichi additions, points, channels and treatments", decks: ["Asian Medicine"] },
    { id: "anatomy", n: "Anatomy and Physiology", what: "Bones, muscles, joints, organs and body terms", decks: ["Anatomy"] },
  ];
  const PASS_EACH = 70, PASS_AVERAGE = 75, LENGTHS = [10, 25, 50], LONGEST = 200;

  /* An answer too long to read as an option, or one shared by too few cards to make wrong options from, is skipped. */
  const usable = (v) => v && v.length <= LONGEST;
  const shuffle = (a, rand) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* An answer that repeats a word of the card's name, when no wrong option does, gives itself away. */
  const words = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().match(/[a-z0-9]{4,}/g) || [];
  const givesAway = (c, right, wrong) => {
    const named = new Set([...words(c.title), ...words(c.sub)]);
    const names = (v) => words(v).some((w) => named.has(w));
    return names(right) && !wrong.some(names);
  };

  /**
   * Multiple-choice questions for one written exam. Each takes one fact of a deck card as the
   * right answer and three of the same fact from other cards of the same kind as wrong ones,
   * preferring cards from the same section. A card whose facts each name a term (the body
   * terms) is asked the other way: its definition, with the section's other terms as wrong
   * options. An answer that gives itself away is not asked. Returns as many as the deck allows, up to n, each with its question (`ask`), the
   * line under it (`note`) and how the results list names it (`asked`).
   */
  Atlas.examQuestions = function (examId, n, rand = Math.random) {
    const exam = Atlas.WRITTEN_EXAMS.find((e) => e.id === examId);
    const cards = Atlas.deck().filter((c) => exam.decks.includes(c.exam));
    const pool = (c, label, near) => [...new Set(cards.filter((o) => o !== c && o.kind === c.kind && (!near || o.sub === c.sub))
      .flatMap((o) => o.facts.filter(([k, v]) => k === label && usable(v)).map(([, v]) => v)))];
    const terms = (c) => [...new Set(cards.filter((o) => o.kind === c.kind && o.sub === c.sub).flatMap((o) => o.facts.map(([k]) => k)))];
    const out = [];
    for (const c of shuffle([...cards], rand)) {
      if (out.length >= n) break;
      const choices = shuffle(c.facts.filter(([, v]) => usable(v)), rand);
      const q = choices.reduce((found, [label, right]) => {
        if (found) return found;
        let wrong = pool(c, label, true).filter((v) => v !== right);
        if (wrong.length < 3) wrong = pool(c, label, false).filter((v) => v !== right);
        if (wrong.length < 3) return null;
        wrong = shuffle(wrong, rand).slice(0, 3);
        if (label !== "Answer" && givesAway(c, right, wrong)) return null;
        const named = label === "Answer" ? c.title : `${c.title}: ${label}`;
        return { label, right, wrong, ask: label === "Answer" ? c.title : `${named}?`, note: label === "Answer" ? "" : c.sub, asked: named };
      }, null) || choices.reduce((found, [label, def]) => {
        if (found || c.kind !== "Body term" || def.toLowerCase().includes(label.toLowerCase())) return found;
        const wrong = shuffle(terms(c).filter((t) => t !== label), rand).slice(0, 3);
        if (wrong.length < 3) return null;
        return { label, right: label, wrong, ask: `Which term means this? ${def}`, note: c.sub, asked: def };
      }, null);
      if (q) out.push({ card: c, ...q, opts: shuffle([q.right, ...q.wrong], rand) });
    }
    return out;
  };

  /** Whether the latest scores pass: every exam at least 70%, and the three averaging 75%. */
  Atlas.examVerdict = function (scores) {
    const done = scores.filter((s) => s !== undefined);
    if (done.length < scores.length) return null;
    const avg = Math.round(done.reduce((a, b) => a + b, 0) / done.length);
    return { avg, pass: done.every((s) => s >= PASS_EACH) && avg >= PASS_AVERAGE };
  };

  const S = { exam: null, qs: [], i: 0, picks: [], len: 25, done: false };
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

  function questionScreen() {
    const q = S.qs[S.i], exam = Atlas.WRITTEN_EXAMS.find((e) => e.id === S.exam), left = S.picks.filter((p) => p === undefined).length;
    return `<div class="ex-wrap"><div class="panel quiz-card ex-q">
      <p class="eyebrow">${esc(exam.n)} · question ${S.i + 1} of ${S.qs.length}</p>
      <div class="quiz-q" tabindex="-1">${esc(q.ask)}</div>${q.note ? `<p class="muted">${esc(q.note)}</p>` : ""}
      <div class="options" role="group" aria-label="Choices">${q.opts.map((o, i) =>
        `<button type="button" data-ex-pick="${i}" aria-pressed="${S.picks[S.i] === i}" class="${S.picks[S.i] === i ? "picked" : ""}">${esc(o)}</button>`).join("")}</div>
      <div class="rv-actions">
        <button class="btn ghost" type="button" data-ex-nav="-1" ${S.i === 0 ? "disabled" : ""}>Back</button>
        ${S.i < S.qs.length - 1 ? `<button class="btn" type="button" data-ex-nav="1">Next</button>` : ""}
        <button class="btn ${S.i === S.qs.length - 1 ? "" : "ghost"}" type="button" data-ex-finish>Finish${left ? ` (${left} unanswered)` : ""}</button>
        <button class="btn ghost" type="button" data-ex-quit>Quit</button>
      </div>
    </div></div>`;
  }

  function resultScreen() {
    const right = S.qs.filter((q, i) => q.opts[S.picks[i]] === q.right).length, pct = Math.round((100 * right) / S.qs.length);
    const missed = S.qs.map((q, i) => ({ q, pick: q.opts[S.picks[i]] })).filter((m) => m.pick !== m.q.right);
    const exam = Atlas.WRITTEN_EXAMS.find((e) => e.id === S.exam);
    return `<div class="ex-wrap">
      <div class="panel ex-result"><p class="eyebrow">${esc(exam.n)}</p>
        <div class="score" tabindex="-1"><div><b>${pct}%</b>score</div><div><b>${right}/${S.qs.length}</b>right</div></div>
        <p>${pct >= PASS_EACH ? `${Atlas.badge("course", "Pass")} At least 70%, the minimum for each written exam.` : `<span class="ex-fail">Below 70%</span>, the minimum for each written exam.`}</p>
        <div class="chips"><button class="btn" type="button" data-ex-again>Another practice exam</button>
          ${missed.length ? `<button class="btn ghost" type="button" data-ex-review>Add the ${missed.length} you missed to your review</button>` : ""}</div>
        <p class="rv-io-msg" id="ex-msg" role="status"></p>
      </div>
      ${missed.length ? `<div class="panel ex-missed"><h3>What you missed</h3><ol>${missed.map(({ q, pick }) => `<li>
        <p><b>${esc(q.asked)}</b></p>
        <p>Right answer: ${esc(q.right)}</p>
        <p class="muted">${pick === undefined ? "Not answered" : `Your answer: ${esc(pick)}`}</p>
        <p class="context-line">${q.card.ref ? `<span class="src">${esc(q.card.ref)}</span> ` : ""}<a href="${q.card.open}">Open its page</a></p></li>`).join("")}</ol></div>` : ""}
      ${scoreboard()}
    </div>`;
  }

  function render() {
    root().innerHTML = !S.exam ? startScreen() : S.done ? resultScreen() : questionScreen();
  }

  function onClick(e) {
    const t = e.target.closest("button");
    if (!t) return;
    const d = t.dataset;
    if (d.exLen) S.len = Number(d.exLen);
    else if (d.exStart) {
      S.exam = d.exStart; S.qs = Atlas.examQuestions(S.exam, S.len); S.i = 0; S.picks = S.qs.map(() => undefined); S.done = false;
    } else if (d.exPick) S.picks[S.i] = Number(d.exPick);
    else if (d.exNav) S.i += Number(d.exNav);
    else if ("exFinish" in d) {
      S.done = true;
      const right = S.qs.filter((q, i) => q.opts[S.picks[i]] === q.right).length;
      Atlas.progress.recordExam(S.exam, Math.round((100 * right) / S.qs.length));
    } else if ("exQuit" in d || "exAgain" in d) S.exam = null;
    else if ("exReview" in d) {
      const keys = [...new Set(S.qs.filter((q, i) => q.opts[S.picks[i]] !== q.right).map((q) => q.card.key))];
      keys.forEach((k) => Atlas.progress.rate(k, false));
      t.disabled = true;
      $("#ex-msg").textContent = `Added. ${keys.length === 1 ? "It comes" : "They come"} back in tomorrow's review.`;
      return;
    } else return;
    render();
    if (d.exStart || d.exNav || "exFinish" in d) root().scrollIntoView({ block: "start" });
    /* The screen is rebuilt, so put focus back where a keyboard or screen reader user expects it. */
    const next = d.exPick ? `[data-ex-pick="${d.exPick}"]` : d.exLen ? `[data-ex-len="${d.exLen}"]`
      : d.exStart || d.exNav ? ".quiz-q" : "exFinish" in d ? ".ex-result .score" : "[data-ex-start]";
    const el = root().querySelector(next);
    if (el) el.focus({ preventScroll: true });
  }

  Atlas.views.exam = function () { root().addEventListener("click", onClick); };
  /* Each visit opens on the exam list, unless an exam is under way. */
  Atlas.examRefresh = () => { if (!S.exam || S.done) S.exam = null; render(); };
})();
