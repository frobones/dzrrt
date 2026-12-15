/*
 * The Home view, the site's front page (address #today): a card each for the Review and Flash
 * cards with the last graded session, one table row per study guide (Atlas.GUIDES) with
 * its guide and quiz, its pages (from its exam's Learn group in Atlas.NAV) and its videos
 * (Atlas.VIDEO_SERIES, videos.js), a small card per quiz subject (Atlas.QUIZ_SUBJECTS, study.js)
 * with its page and quiz, then a Client cases card beside a Practice exams card with each
 * written exam's last score.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const esc = (s) => Atlas.esc(s);
  const pct = (n, of) => (of ? Math.round((100 * n) / of) : 0);
  /* What each study page covers, by its address, for the rows on the guide cards. */
  const PAGE_NOTE = {
    foundations: "TCM theory, Handbook 3.9-3.61",
    chuden: "Bu and Xie, Five Spirits, moxibustion and the rest of 3.89-3.101",
    phases: "Sheng and Ko cycles, and what belongs to each phase",
    clock: "Each channel's two-hour peak",
    depth: "Channel depths and the pain types",
    lenses: "Western and Eastern views of a complaint",
    anatomy: "Exam muscles by body region, and the bones and joints",
    organs: "Body systems and the organ worksheets",
    terms: "Positions, directions, planes and movements",
    kata: "The 60 steps and the points each presses",
    katatheory: "What the kata works in channel terms",
    arts: "Seifukujitsu arts #1-22 and #50",
    standards: "Ethics, hygiene, legal guidelines and boundaries",
    history: "The AJJF, the DZRSI, Professor Okazaki and bodywork",
  };

  function review() {
    const last = Atlas.progress.session(), day = Atlas.progress.today();
    const lastLine = last
      ? `Last session${last.day === day ? " today" : ""}: ${last.right} of ${last.total} passed (${pct(last.right, last.total)}%), ${last.pass ? "a pass" : "not a pass yet"}.`
      : "Go through as many as you like, and stop whenever you like for a grade.";
    const card = (id, title, text, href, go) => `<section class="panel home-review" aria-labelledby="home-${id}-h">
        <h3 id="home-${id}-h">${title}</h3>
        <p class="home-due">${text}</p>
        <a class="btn home-go home-quiz" href="${href}">${go}</a>
      </section>`;
    return `<div class="home-practice">
      ${card("review", "Review", "A shuffled stack of cards from all your exams, each part asked as multiple choice and marked for you.", "#review", "Start review")}
      ${card("flash", "Flash cards", "The same cards with the question on the front: say the answer, turn it over and mark yourself.", "#flash", "Start flash cards")}
      <p class="muted home-last">${lastLine}</p>
    </div>`;
  }

  /*
   * A guide's study pages: its exam's Learn pages, where a guide that has a page of its own
   * (Chuden Ichi additions) takes that one alone and the exam's other guide leaves it out, and
   * the DZRSI page is linked by the guide's own part (its Standards of Practice or History tab).
   */
  function pagesOf(g, group) {
    const part = { standards: Atlas.DZRSI.standards, history: Atlas.DZRSI.history }[g.id];
    if (part) return [[`#dz-${part[0].id}`, g.n, PAGE_NOTE[g.id]]];
    const others = Atlas.GUIDES.filter((x) => x.exam === g.exam && x !== g).map((x) => x.id);
    const own = others.length && group.items.filter(([v]) => v === g.id);
    return (own && own.length ? own : group.items.filter(([v]) => !others.includes(v))).map(([v, n]) => [`#${v}`, n, PAGE_NOTE[v]]);
  }

  /*
   * A guide's videos, as one more link: its own episode where it has one by name (Standards of
   * Practice, History), otherwise its exam's episodes, which the exam's first guide takes.
   */
  function videosOf(g) {
    const own = Atlas.VIDEO_SERIES.filter((e) => e.id === g.id);
    const first = Atlas.GUIDES.find((x) => x.exam === g.exam) === g;
    const eps = own.length ? own : first ? Atlas.VIDEO_SERIES.filter((e) => e.exam === g.exam) : [];
    if (!eps.length) return [];
    const mins = eps.map((e) => e.min), low = Math.min(...mins), high = Math.max(...mins);
    return [[`#v-${eps[0].id}`, eps.length > 1 ? "Videos" : "Video",
      eps.length > 1 ? `${eps.length} episodes, ${low} to ${high} minutes each` : `1 episode, ${low} minutes`]];
  }

  /* One row of the study guide table; on a phone each row stacks as a card (style.css). */
  function guideRow(g, group) {
    return `<tr>
      <th scope="row"><span class="home-guide">${esc(g.n)}</span><span class="src">${esc(g.ref)}</span></th>
      <td><div class="home-acts"><a class="btn home-go" href="#sg-${g.id}">Study guide</a>
        <a class="btn home-go home-quiz" href="#quiz-${g.id}">Quiz</a></div></td>
      <td><ul class="home-pages">${[...pagesOf(g, group), ...videosOf(g)].map(([h, n, d]) => `<li><a href="${esc(h)}"><b>${esc(n)} <span aria-hidden="true">›</span></b><span class="muted">${esc(d)}</span></a></li>`).join("")}</ul></td>
    </tr>`;
  }

  /* One quiz subject: the page to study it on and its quiz, with the ways to be asked underneath. */
  const subjectCard = (s) => `<li class="panel home-subject">
      <h4>${esc(s.n)}</h4>
      <div class="home-acts"><a class="btn home-go" href="${esc(s.open)}" aria-label="Explore ${esc(s.n)}">Explore</a>
        <a class="btn home-go home-quiz" href="#quiz-${s.id}" aria-label="Quiz ${esc(s.n)}">Quiz</a></div>
      <p class="muted">${esc(s.ways)}</p>
    </li>`;

  const casesCard = () => `<section class="panel home-cases" aria-labelledby="home-cases-h">
      <h3 id="home-cases-h">Client cases</h3>
      <p class="muted">Work out a session for a made-up client, with the same five questions every time. Read a case worked out first, then try it with some steps blank, then with every step blank. ${Atlas.CASES.length} cases.</p>
      <a class="btn home-go home-quiz" href="#cases">Open client cases</a>
    </section>`;

  /* The Practice exams card: each written exam's last practice score against the pass marks. */
  function examsCard() {
    const { each, average } = Atlas.PASS_MARKS;
    const tiles = Atlas.WRITTEN_EXAMS.map((e) => {
      const s = Atlas.progress.exam(e.id), cls = s ? (s.pct >= each ? "good" : "bad") : "";
      return `<li><span class="muted">${esc(e.n)}</span><b class="${cls}">${s ? `${s.pct}%` : "Not taken"}</b>${s ? `<span class="muted">last practice exam</span>` : ""}</li>`;
    }).join("");
    return `<section class="panel home-exams" aria-labelledby="home-exams-card-h">
      <div class="home-exams-head"><h3 id="home-exams-card-h">Practice exams</h3><span class="src">Handbook 1.10-1.11</span></div>
      <p class="muted">A mock of each written exam, scored like the real one: at least ${each}% on each and an average of at least ${average}%.</p>
      <ul class="home-exam-scores">${tiles}</ul>
      <a class="btn home-go home-quiz" href="#exam">Take a practice exam</a>
    </section>`;
  }

  function render() {
    const root = document.querySelector("#view-today");
    const learn = Atlas.NAV.find((p) => p.id === "learn");
    root.innerHTML = `<div class="home">
      <div class="today-head"><h2>Home</h2>
        <p class="muted">A study companion for the Chuden Ichi exams. Review a few cards, then work through a study guide or a subject below.
          New here? <a href="#v-intro">Start with the ${Atlas.VIDEO_SERIES.find((e) => e.id === "intro").min}‑minute intro video</a>.</p></div>
      ${review()}
      <section aria-labelledby="home-exams-h">
        <h3 id="home-exams-h">Study by guide</h3>
        <div class="panel home-guides"><table>
          <thead><tr><th scope="col">Guide</th><th scope="col">Study and quiz</th><th scope="col">Study pages</th></tr></thead>
          <tbody>${Atlas.GUIDES.map((g) => guideRow(g, learn.groups.find((x) => x.n === g.exam))).join("")}</tbody>
        </table></div>
      </section>
      <section aria-labelledby="home-subjects-h">
        <h3 id="home-subjects-h">Study by subject</h3>
        <ul class="home-subjects">${Atlas.QUIZ_SUBJECTS.map(subjectCard).join("")}</ul>
      </section>
      <div class="home-apply">${casesCard()}${examsCard()}</div>
      <p class="muted today-note">Your progress is kept in this browser only, and nothing is sent anywhere. To keep a copy or move it to another device, use <a href="#review">Review</a> → Saved progress.</p>
    </div>`;
  }

  Atlas.views.today = render;
  Atlas.todayRefresh = render;
})();
