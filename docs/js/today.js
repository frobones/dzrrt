/*
 * The Today view, the site's front page: a short "Start here" path for a first visit, the
 * places you opened most recently, the day's review (review.js), and the study pages grouped by
 * exam (from Atlas.NAV) with how much of each you know.
 * What you have seen and opened is kept in this browser only (Atlas.seen, Atlas.recent).
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const esc = (s) => Atlas.esc(s);
  const LONG_LIFE = ["LI4", "SI11", "ST36", "KD1"];
  const VIEW_NAMES = Object.fromEntries(Atlas.NAV.flatMap((p) => (p.view ? [[p.view, p.n]] : p.groups.flatMap((g) => g.items.map(([v, n]) => [v, n])))));
  VIEW_NAMES.study = "Practice";

  const byId = (list, id) => list.find((x) => x.id === id);

  /** What a remembered address opened, in words: "LI 4 · Joining Valley", "Kata step 32". */
  function placeName(hash) {
    const [, pre, rest] = hash.match(/^([a-z]+)-(.*)$/) || [];
    const id = rest && decodeURIComponent(rest);
    const P = Atlas.POINTS[id], ch = Atlas.CHANNELS[id], step = Atlas.KATA.find((k) => String(k.n) === id);
    const art = Atlas.ARTS.find((a) => String(a.n) === id), m = byId(Atlas.MUSCLES, id);
    const g = byId(Atlas.MUSCLE_GROUPS, id), r = byId(Atlas.MUSCLE_REGIONS, id), v = Atlas.VIDEOS[id];
    const rp = Atlas.readingPageOf(hash), rd = rp && Atlas.READING[rp];
    const names = {
      ...(rd ? { [pre]: { kind: rd.kind, n: rd.data.sections.find((x) => x.id === id).t } } : {}),
      p: P && { kind: "Point", n: `${Atlas.code(id)} · ${P.en}` },
      ch: ch && { kind: "Channel", n: ch.name },
      kata: step && { kind: "Kata", n: `Step ${step.n} · ${step.t}` },
      art: art && { kind: "Seifukujitsu", n: `Art #${art.n} · ${art.en}` },
      m: m && { kind: "Muscle", n: m.n },
      g: g && { kind: "Muscle group", n: g.n },
      r: r && { kind: "Region tour", n: r.n },
      v: v && { kind: "Video", n: v.title },
      bone: { kind: "Bone", n: id },
      joint: { kind: "Joint", n: id },
      lm: { kind: "Landmark", n: id },
      c: { kind: "Connections", n: id },
      case: { kind: "Client case", n: (Atlas.CASES.find((x) => x.id === id) || {}).n },
      sg: { kind: "Study guide", n: ((Atlas.GUIDES.find((x) => x.id === id) || {}).n || id) + " study guide" },
    };
    return names[pre] || null;
  }

  function startHere() {
    const llSeen = LONG_LIFE.filter((id) => Atlas.seen("p-" + id)).length;
    const steps = [
      { done: Atlas.seen("v-intro") || Atlas.seen("intro"), n: "Watch the intro video", d: "The big ideas the Asian Medicine exam opens with.", act: `<a class="btn" href="#v-intro">Watch</a>` },
      { done: llSeen === LONG_LIFE.length, n: "Find the four Long Life points", d: `Open each one on the body: ${llSeen} of ${LONG_LIFE.length} so far (Handbook 3.8).`,
        act: `<span class="today-pts">${LONG_LIFE.map((id) => Atlas.ptLink(id)).join("")}</span>` },
      { done: Atlas.progress.started(), n: "Do your first daily review", d: "Recall a few facts from each exam; the site schedules when each comes back.", act: `<a class="btn" href="#review">Review</a>` },
    ];
    const left = steps.filter((s) => !s.done).length;
    if (!left) return `<section class="panel today-start today-done"><p><b>Start here: done.</b> <span class="muted">Pick an exam below to keep going.</span></p></section>`;
    return `<section class="panel today-start" aria-labelledby="today-start-h">
      <h3 id="today-start-h">Start here</h3>
      <p class="muted">Three short steps, about ten minutes each.</p>
      <ol>${steps.map((s, i) => `<li class="${s.done ? "done" : ""}">
        <span class="today-num" aria-hidden="true">${s.done ? "✓" : i + 1}</span>
        <div><b>${esc(s.n)}</b>${s.done ? ' <span class="sr-only">(done)</span>' : ""}<p class="muted">${esc(s.d)}</p></div>
        <div class="today-act">${s.act}</div></li>`).join("")}</ol></section>`;
  }

  /* The day's review: how many cards wait, the last graded session, and a strip of the last seven days. */
  function review() {
    const { due, fresh } = Atlas.dueToday(), n = due.length + fresh.length, day = Atlas.progress.today(), last = Atlas.progress.session();
    const week = [6, 5, 4, 3, 2, 1, 0].map((k) => Atlas.progress.addDays(day, -k));
    const label = (d) => new Date(d + "T12:00").toLocaleDateString(undefined, { weekday: "narrow" });
    return `<section class="panel today-review" aria-labelledby="today-review-h">
      <h3 id="today-review-h">Daily review</h3>
      ${n ? `<p class="today-due"><b>${n}</b> card${n > 1 ? "s" : ""} ready${due.length && fresh.length ? ` <span class="muted">(${due.length} due, ${fresh.length} new)</span>` : ""}</p>
        <p class="muted">About ${Math.max(1, Math.round(n * 0.25))} minutes, mixed across your exams.</p>
        <a class="btn" href="#review">Start review</a>`
        : `<p class="today-due">All caught up</p><p class="muted">Nothing is due until tomorrow. The review keeps going with cards ahead of their schedule.</p>
        <a class="btn ghost" href="#review">Keep practising</a>`}
      ${last ? `<p class="muted today-last">Last session${last.day === day ? " today" : ""}: ${last.right} of ${last.total} passed (${Math.round((100 * last.right) / last.total)}%), ${last.pass ? "a pass" : "not a pass yet"}.</p>` : ""}
      <div class="today-week" aria-label="Cards reviewed on each of the last seven days">${week.map((d) => {
        const c = Atlas.progress.reviewedOn(d);
        return `<span class="${c ? "on" : ""}${d === day ? " now" : ""}" title="${d}: ${c} card${c === 1 ? "" : "s"}"><i>${esc(label(d))}</i></span>`;
      }).join("")}</div>
    </section>`;
  }

  function recent() {
    const places = Atlas.recent().map((h) => ({ h, p: placeName(h) })).filter((x) => x.p);
    if (!places.length) return "";
    const [first, ...rest] = places;
    return `<section class="panel today-recent" aria-labelledby="today-recent-h">
      <h3 id="today-recent-h">Pick up where you left off</h3>
      <a class="today-continue" href="#${esc(first.h)}"><span class="eyebrow">${esc(first.p.kind)}</span><b>${esc(first.p.n)}</b><span class="today-go">Continue →</span></a>
      ${rest.length ? `<p class="eyebrow" style="margin-top:12px">Also recently</p><ul class="today-list">${rest.map((x) =>
        `<li><a href="#${esc(x.h)}">${esc(x.p.n)}</a> <span class="muted">${esc(x.p.kind)}</span></li>`).join("")}</ul>` : ""}
    </section>`;
  }

  function exams() {
    const learn = Atlas.NAV.find((p) => p.id === "learn");
    const known = Object.fromEntries(Atlas.examProgress().map((e) => [e.exam, e]));
    const meter = (e) => e ? `<div class="today-meter" title="${e.known} of ${e.total} review cards known"><span style="width:${Math.round((e.known / e.total) * 100)}%"></span></div>
      <p class="muted today-known">${Math.round((e.known / e.total) * 100)}% known · ${e.known} of ${e.total} cards</p>` : "";
    return `<section aria-labelledby="today-exams-h">
      <h3 id="today-exams-h">Study by exam</h3>
      <div class="today-exams">${learn.groups.map((g) => `<div class="panel">
        <b>${esc(g.n)}</b><p class="src">Study guide: ${esc(g.ref)}</p>${meter(known[g.n])}
        <p class="today-guides">${Atlas.GUIDES.filter((x) => x.exam === g.n).map((x) => { const p = Atlas.guideProgress(x);
          return `<a href="#sg-${x.id}">${esc(x.n === g.n ? "Study guide" : x.n)} topics</a> <span class="muted">${p.done} of ${p.total} known</span>`; }).join("<br>")}</p>
        <ul class="today-list">${g.items.map(([v, n]) => `<li><a href="#${v}">${esc(n)}</a></li>`).join("")}</ul></div>`).join("")}</div>
    </section>`;
  }

  function render() {
    const root = document.querySelector("#view-today");
    root.innerHTML = `<div class="today">
      <div class="today-head"><h2>Today</h2>
        <p class="muted">A study companion for the Chuden Ichi exams. Review a few cards each day, then learn or explore
          from the menus above.</p></div>
      <div class="today-top">${startHere()}${review()}${recent()}</div>
      ${exams()}
      <p class="muted today-note">What you have opened and reviewed is remembered in this browser only, and nothing is sent anywhere. To keep a copy or move it to another device, use <a href="#review">Daily review</a> → Your progress.</p>
    </div>`;
  }

  Atlas.views.today = render;
  Atlas.todayRefresh = render;
})();
