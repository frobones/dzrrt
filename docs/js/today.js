/*
 * The Today view, the site's front page: a short "Start here" path for a first visit, the
 * places you opened most recently, and the study pages grouped by exam (from Atlas.NAV).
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
    const names = {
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
    };
    return names[pre] || null;
  }

  function startHere() {
    const llSeen = LONG_LIFE.filter((id) => Atlas.seen("p-" + id)).length;
    const steps = [
      { done: Atlas.seen("intro"), n: "Watch the intro video", d: "The big ideas the Asian Medicine exam opens with.", act: `<a class="btn" href="#intro">Watch</a>` },
      { done: llSeen === LONG_LIFE.length, n: "Find the four Long Life points", d: `Open each one on the body: ${llSeen} of ${LONG_LIFE.length} so far (Handbook 3.8).`,
        act: `<span class="today-pts">${LONG_LIFE.map((id) => Atlas.ptLink(id)).join("")}</span>` },
      { done: Atlas.seen("study"), n: "Try a practice quiz", d: "Find points on the body, name them, and match them to what they treat.", act: `<a class="btn" href="#study">Practice</a>` },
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
    return `<section aria-labelledby="today-exams-h">
      <h3 id="today-exams-h">Study by exam</h3>
      <div class="today-exams">${learn.groups.map((g) => `<div class="panel">
        <b>${esc(g.n)}</b><p class="src">Study guide: ${esc(g.ref)}</p>
        <ul class="today-list">${g.items.map(([v, n]) => `<li><a href="#${v}">${esc(n)}</a></li>`).join("")}</ul></div>`).join("")}</div>
    </section>`;
  }

  function render() {
    const root = document.querySelector("#view-today");
    root.innerHTML = `<div class="today">
      <div class="today-head"><h2>Today</h2>
        <p class="muted">A study companion for the Chuden Ichi exams. Practice is on <a href="#study">Practice</a>; browse the body on
          <a href="#atlas">Atlas</a> and <a href="#anatomy">Anatomy</a>.</p></div>
      <div class="today-top">${startHere()}${recent()}</div>
      ${exams()}
      <p class="muted today-note">What you have opened is remembered in this browser only, and nothing is sent anywhere.</p>
    </div>`;
  }

  Atlas.views.today = render;
  Atlas.todayRefresh = render;
})();
