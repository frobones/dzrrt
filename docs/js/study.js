/*
 * The Quizzes view. The first row picks what to study: a subject (points, muscles, bones,
 * landmarks, organs, treatment) or an exam's study guide (Atlas.GUIDES). The second row picks how
 * to be asked:
 *   find    - click where it is on the body (points on the 2D figures, the rest in 3D, find.js)
 *   name    - name the one lit on the body
 *   clues   - which point or muscle fits this description
 *   channel - which channel a point belongs to
 *   action  - what a muscle does
 *   mixed   - all of the subject's ways, shuffled
 * or, for a study guide, whether to ask all of it or one topic. Its questions come from its review
 * cards (Atlas.quizQuestions, exam.js).
 *
 * Questions are random by default. Deck mode instead deals every question in the pool
 * once, in shuffled order, and ends the round with a score and the ones missed.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => Atlas.esc(s);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const HIT = 12; // figure units: about one thumb-width on the drawing

  /* Hide the point's own names so a description doesn't give the answer away. */
  function mask(text, p) {
    const ch = p.ch && Atlas.CHANNELS[p.ch];
    const num = (p.code || p.id).replace(/^[A-Z]+/, "");
    const words = [p.code, p.id, p.name && p.name.t, ...(p.name ? p.name.t.split(", ") : []), p.py, p.en, p.alt,
      ch && num && `${ch.name} ${num}`, ch && num && `${p.ch} ${num}`]
      .filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    return words.reduce((t, w) => t.replace(new RegExp(`\\b${w}\\b`, "gi"), "____"), text);
  }
  /* A point's clues: its course notes, and under Everything its traditional actions too. */
  const pointNotes = (p) => [...(p.course || []).map((c) => c.t), ...(Atlas.examOnly() ? [] : p.fx)].filter((t) => t.length > 18);
  /* Where a point is: the course's words, and under Everything the standard (WHO) location. */
  const pointWhere = (p) => [p.where && `Where: ${p.where.t}`, p.use && `Used for: ${p.use.t}`,
    !Atlas.examOnly() && `Standard location (general TCM): ${p.loc}`].filter(Boolean);

  /*
   * Treatment questions: each item has an id and builds its question with fresh distractors.
   * They come from the Seifukujitsu arts (Handbook 2.51-2.59), the emotions in the
   * Pathogens and Emotions handout, and the six pain types (Types of Pain handout, 3.97).
   */
  const ARTS = Atlas.ARTS, EMO = Object.entries(Atlas.PHASES.emotions), PAIN = Atlas.PAIN;
  const artName = (a) => `#${a.n} ${a.jp}`;
  const others = (list, keep, label, n = 3) => {
    const seen = new Set([label(keep)]), out = [];
    for (const x of shuffle(list.filter((y) => y !== keep))) { if (!seen.has(label(x))) { seen.add(label(x)); out.push(x); } if (out.length === n) break; }
    return out;
  };
  /* #1 and #2 share a technique, so neither is a distractor for the other. */
  const notTwin = (a) => (b) => !([1, 2].includes(a.n) && [1, 2].includes(b.n));
  const choose = (right, wrong, label) => shuffle([right, ...wrong]).map((x) => ({ ok: x === right, label: label(x), of: x }));
  const artMore = (a) => `${Atlas.artFacts(a)}<div><button class="pt" data-art="${a.n}">Open #${a.n} in Seifukujitsu</button></div>`;
  const emoMore = ([el, e]) => `<div class="d-section"><h4>${esc(e.e)} · ${esc(Atlas.ELEMENTS[el].name)}</h4><p style="margin:0">${esc(e.effect)}</p>
    <div class="course-note"><b>DZRRT approach.</b> ${esc(e.tx)} <b>Zone:</b> ${esc(e.zone)}. <b>Points:</b> ${e.pts.map(Atlas.ptLink).join(", ")}<div class="src">Pathogens and Emotions handout; Handbook 3.55</div></div>
    <div><button class="pt" data-view="phases">Open Five Phases</button></div></div>`;
  /* Labelled facts, one per row: a question's `rows`, and the muscle picked by mistake. */
  const factRows = (rows) => `<dl class="fact-rows">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>`;
  const painMore = (t) => `<div class="d-section"><h4>${esc(t.k)} pain</h4><p style="margin:0"><b>Feels:</b> ${esc(t.feel)}. <b>Worse:</b> ${esc(t.worse)}.${t.better ? ` <b>Better:</b> ${esc(t.better)}.` : ""}</p>
    <div class="course-note"><b>Approach.</b> ${esc(t.tx)}<div class="src">Types of Pain handout; Handbook 3.97</div></div>
    <div><button class="pt" data-view="depth">Open Depth &amp; Pain</button></div></div>`;
  const TREATMENTS = [
    ...ARTS.map((a) => ({ id: `art-en-${a.n}`, miss: `${artName(a)}: its condition`, make: () => ({
      prompt: `Seifukujitsu <b>${esc(artName(a))}</b> addresses which condition?`,
      opts: choose(a, others(ARTS.filter(notTwin(a)), a, (x) => x.en), (x) => x.en), more: () => artMore(a) }) })),
    ...ARTS.map((a) => ({ id: `art-jp-${a.n}`, miss: `The art for ${a.en.toLowerCase()}`, make: () => ({
      prompt: `Which Seifukujitsu art addresses <b>${esc(a.en.toLowerCase())}</b>?`,
      opts: choose(a, others(ARTS.filter(notTwin(a)), a, artName), artName), more: () => artMore(a) }) })),
    ...ARTS.filter((a) => a.n !== 2).map((a) => ({ id: `art-areas-${a.n}`, miss: `${artName(a)}: its areas`, make: () => ({
      prompt: "Which art works these areas?", clues: a.areas,
      opts: choose(a, others(ARTS.filter(notTwin(a)), a, artName), (x) => `${artName(x)} · ${x.en}`), more: () => artMore(a) }) })),
    ...EMO.map((x) => ({ id: `emo-zone-${x[0]}`, miss: `${x[1].e}: zone`, make: () => ({
      prompt: `Which zone does the handout work for <b>${esc(x[1].e.toLowerCase())}</b>?`,
      opts: choose(x, others(EMO, x, (y) => y[1].zone), (y) => y[1].zone), more: () => emoMore(x) }) })),
    ...EMO.map((x) => ({ id: `emo-pts-${x[0]}`, miss: `${x[1].e}: points`, make: () => ({
      prompt: `Which points does the handout use for <b>${esc(x[1].e.toLowerCase())}</b>?`,
      opts: choose(x, others(EMO, x, (y) => y[1].pts.join(" ")), (y) => y[1].pts.map(Atlas.code).join(", ")), more: () => emoMore(x) }) })),
    ...EMO.map((x) => ({ id: `emo-tx-${x[0]}`, miss: `${x[1].e}: approach`, make: () => ({
      prompt: `Which DZRRT approach does the handout give for <b>${esc(x[1].e.toLowerCase())}</b>?`,
      opts: choose(x, others(EMO, x, (y) => y[1].tx), (y) => y[1].tx), more: () => emoMore(x) }) })),
    ...PAIN.map((t) => ({ id: `pain-type-${t.k}`, miss: `Recognize ${t.k.toLowerCase()} pain`, make: () => ({
      prompt: "Which type of pain is this?",
      rows: [["Feels", t.feel], ["Worse", t.worse], ...(t.better ? [["Better", t.better]] : [])].map(([k, v]) => [k, v.replace(new RegExp(`\\b${t.k}\\w*`, "gi"), "____")]),
      opts: choose(t, others(PAIN, t, (y) => y.k), (y) => `${y.k} pain`), more: () => painMore(t) }) })),
    ...PAIN.map((t) => ({ id: `pain-tx-${t.k}`, miss: `${t.k} pain: approach`, make: () => ({
      prompt: `How does the handout approach <b>${esc(t.k.toLowerCase())}</b> pain?`,
      opts: choose(t, others(PAIN, t, (y) => y.tx), (y) => y.tx), more: () => painMore(t) }) })),
  ];
  /*
   * Muscle questions (Netter's chapter 3, the muscles with an origin, insertion and action).
   * Wrong answers come from the same body region where it has enough, and from the muscles
   * in scope; in action questions no two choices share an action.
   */
  const MUSCLES = Atlas.MUSCLES.filter((m) => m.o && m.i && m.a);
  /* Hide the muscle's own name inside its clues, such as "psoas major tendon" in iliacus. */
  const maskMuscle = (text, m) => text.replace(new RegExp(m.n.split(/[ ,()]+/).filter((w) => w.length > 3).join("|") || "^$", "gi"), "____");
  function muscleOthers(m, byAction) {
    const pool = MUSCLES.filter((x) => x !== m && (!Atlas.examOnly() || x.exam) && (!byAction || x.a !== m.a));
    const near = pool.filter((x) => x.region === m.region);
    const used = new Set([m.a]);
    return shuffle(near.length >= 3 ? near : pool).filter((x) => !byAction || (!used.has(x.a) && used.add(x.a))).slice(0, 3);
  }
  /*
   * After an answer: the muscle picked by mistake, to tell the two apart, then what the question didn't
   * already say about the right one: Netter's note, the exam chart's difference and its nerve.
   */
  const muscleMore = (m, wrong, { byAction = false, rows = [] } = {}) => `${wrong ? `<div class="wrong-pick">
      <h4><span aria-hidden="true">✕</span> ${byAction ? `Your pick is what ${esc(wrong.n)} does` : `Your pick: ${esc(wrong.n)}`}</h4>
      ${factRows([["Origin", wrong.o], ["Insertion", wrong.i], ...(byAction ? [] : [["Action", wrong.a]])])}
      <div class="src">Netter plate ${esc(wrong.plate)}</div></div>` : ""}
    <div class="d-section"><h4>More on ${esc(m.n)}</h4>
      ${rows.length ? factRows(rows) : ""}
      ${[m.note, m.chart].filter(Boolean).map((t) => `<p style="margin:0">${esc(t)}</p>`).join("")}
      <p style="margin:0"><b>Nerve:</b> ${esc(m.nerve)}.</p>
      <div class="src">Netter plate ${esc(m.plate)}</div>
      <div><button class="pt" data-muscle="${m.id}">Open ${esc(m.n)} in Anatomy</button></div></div>`;
  const attachments = (m) => [["Origin", m.o], ["Insertion", m.i]];
  const allRows = (m) => [...attachments(m), ["Action", m.a]];
  const onBody = (m) => ({ kind: "muscle", id: m.id });
  const MUSCLE_CLUES = MUSCLES.map((m) => ({ id: m.id, exam: Boolean(m.exam), miss: m.n, make: () => ({
    prompt: "Which muscle is this?", find: onBody(m), stage: "blank", peek: true,
    rows: allRows(m).map(([k, v]) => [k, maskMuscle(v, m)]),
    opts: choose(m, muscleOthers(m, false), (x) => x.n), more: (wrong) => muscleMore(m, wrong) }) }));
  const MUSCLE_ACTION = MUSCLES.map((m) => ({ id: m.id, exam: Boolean(m.exam), miss: m.n, make: () => ({
    prompt: `What does <b>${esc(m.n)}</b> do?`, find: onBody(m), stage: "shown",
    rows: attachments(m),
    opts: choose(m, muscleOthers(m, true), (x) => x.a), more: (wrong) => muscleMore(m, wrong, { byAction: true }) }) }));

  /* Find it and Name it on the 3D body, for one kind of thing in Atlas.FIND. */
  const bodyMore = (kind, x) => (kind === "muscle" ? (wrong) => { const m = MUSCLES.find((y) => y.id === x.id); return muscleMore(m, wrong, { rows: allRows(m) }); } : x.more);
  const findDeck = (kind) => Atlas.FIND[kind].items.map((x) => ({ id: x.id, exam: x.exam, miss: x.n, make: () => ({
    prompt: `Find it: <b>${esc(x.n)}</b>`, find: { kind, id: x.id }, stage: "find", more: bodyMore(kind, x),
    sub: `${Atlas.FIND[kind].how} The first click zooms in, and the next one answers.` }) }));
  const nameDeck = (kind) => Atlas.FIND[kind].items.map((x) => ({ id: x.id, exam: x.exam, miss: x.n, make: () => {
    const pool = Atlas.FIND[kind].items.filter((y) => y.exam || !Atlas.examOnly());
    const of = (y) => (kind === "muscle" ? MUSCLES.find((m) => m.id === y.id) : y);
    return { prompt: Atlas.FIND[kind].ask, find: { kind, id: x.id }, stage: "name", more: bodyMore(kind, x),
      opts: choose(of(x), Atlas.findOthers(kind, x, pool).map(of), (y) => y.n) };
  } }));

  /* Point questions are drawn on the 2D figures (askPoint). Channel questions need a channel, so extra points sit them out. */
  const pointDeck = (has = () => true) => Object.values(Atlas.POINTS).filter(has).map((p) => ({ id: p.id, exam: Atlas.isCourse(p), miss: Atlas.pointLabel(p.id), p }));
  for (const t of TREATMENTS) t.exam = true; // all course material
  const WAYS = {
    mixed: ["Mixed", "Every way of asking, shuffled together."],
    find: ["Find it", "You get the name. Click where it is on the body."],
    name: ["Name it", "It is lit on the body. Pick its name."],
    clues: ["From clues", "You get a description. Pick what it describes."],
    channel: ["Channel", "Pick the channel the marked point is on."],
    action: ["Action", "You get the muscle. Pick what it does."],
  };
  /* open: the page where the subject is studied, for Home's Explore buttons. */
  const SUBJECTS = {
    points: { n: "Points", open: "#atlas", decks: { find: pointDeck(), name: pointDeck(), clues: pointDeck(), channel: pointDeck((p) => p.ch) } },
    muscles: { n: "Muscles", open: "#anatomy", decks: { find: findDeck("muscle"), name: nameDeck("muscle"), clues: MUSCLE_CLUES, action: MUSCLE_ACTION } },
    bones: { n: "Bones", open: "#bone-Femur", decks: { find: findDeck("bone"), name: nameDeck("bone") } },
    landmarks: { n: "Landmarks", open: "#lm-acromion", decks: { find: findDeck("landmark"), name: nameDeck("landmark") } },
    organs: { n: "Organs", open: "#organ-all", decks: { find: findDeck("organ"), name: nameDeck("organ") } },
    treatment: { n: "Treatment", open: "#arts", short: "Which art, zone or approach fits a condition", decks: { treatment: TREATMENTS }, help: "Which Seifukujitsu art, zone or approach goes with a condition." },
  };
  /** The quiz subjects for Home: id, name, the page to study it on, and the ways to be asked. */
  Atlas.QUIZ_SUBJECTS = Object.entries(SUBJECTS).map(([id, s]) => ({ id, n: s.n, open: s.open, ways: s.short || Object.keys(s.decks).map((w) => WAYS[w][0]).join(", ") }));
  /* An item's id is unique across its subject's ways. */
  for (const { decks } of Object.values(SUBJECTS)) {
    for (const [way, items] of Object.entries(decks)) items.forEach((t) => { t.about = t.id; t.id = `${way}:${t.id}`; t.way = way; });
  }
  const guideOf = (id) => Atlas.GUIDES.find((g) => g.id === id);
  /* A study guide's questions: one fact of a review card at a time. make returns null for a card that can't be asked fairly this time. */
  const cardItem = (g, card) => ({ id: card.key, about: card.key, miss: card.title, card, make: () => {
    const [q] = Atlas.quizQuestions([card], 1);
    return q ? { prompt: esc(q.ask), note: q.note, tag: Atlas.guideTopicOf(g, card).t, opts: choose(q.right, q.wrong, (x) => x),
      more: () => `<div class="d-section">${card.ref ? `<div class="src">${esc(card.ref)}${card.gen ? " " + Atlas.badge("general", card.gen === true ? "General anatomy" : card.gen, "Not from the course material") : ""}</div>` : ""}
        <div><a class="chip" href="${esc(card.open)}">Open its page</a></div></div>` } : null;
  } });

  /* Hide a channel's names too, for Channel questions. */
  function maskChannel(text, code) {
    const ch = Atlas.CHANNELS[code];
    const words = [ch.name, code, ...(ch.alias || "").split(/[\/,]/), ...ch.name.split(" ").filter((w) => w.length > 4)]
      .map((w) => w.trim()).filter(Boolean).sort((a, b) => b.length - a.length)
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    return words.reduce((t, w) => t.replace(new RegExp(`\\b${w}\\b`, "gi"), "____"), text);
  }

  const FIRST = { subject: "points", guide: Atlas.GUIDES[0].id };
  /* Set once the view is built: shows what an address asks for. */
  let goHook = null;
  /** Open the quiz named in an address: "muscles~find", "asian" or "asian~<topic>"; nothing keeps the last one. */
  Atlas.studyGo = (arg) => goHook(arg);

  Atlas.views.study = function () {
    const root = $("#view-study");
    const S = {
      what: FIRST.subject, way: "find", topic: null, last: { ...FIRST }, course: Atlas.examOnly(), no3d: false, q: null, right: 0, total: 0, streak: 0, best: Atlas.store.get("best", 0), answered: false,
      deckMode: Atlas.store.get("deck", false), deck: [], deckSize: 0, round: { right: 0, missed: [] }, done: false,
    };
    const group = (id, label, list) => `<div class="qz-group" data-group="${id}" role="group" aria-label="${label}"><span class="qz-label">${label}</span>
      ${list.map(([k, n]) => `<button class="chip" type="button" data-what="${k}" aria-pressed="false">${esc(n)}</button>`).join("")}</div>`;
    root.innerHTML = `
      <div class="qz-top"><h2>Quizzes</h2>
        <div class="qz-tools"><label class="toggle"><input type="checkbox" id="study-deck"> Every question once</label>
          <button class="btn ghost" id="study-reset" type="button">Reset score</button></div></div>
      <div class="qz-nav" id="qz-nav">
        <div class="qz-sides" role="group" aria-label="Choose by"><button type="button" data-side="subject">By subject</button><button type="button" data-side="guide">By study guide</button></div>
        ${group("subject", "By subject", Object.entries(SUBJECTS).map(([k, x]) => [k, x.n]))}
        ${group("guide", "By study guide", Atlas.GUIDES.map((g) => [g.id, g.n]))}
        <div class="qz-how"><div class="seg" id="qz-ways" role="group" aria-label="How to be asked">${Object.entries(WAYS).map(([k, [n]]) => `<button type="button" data-way="${k}" aria-pressed="false">${n}</button>`).join("")}</div>
          <div class="seg" id="qz-scope" role="group" aria-label="How much of the guide"><button type="button" data-scope-of="whole" aria-pressed="true">Whole guide</button><button type="button" data-scope-of="one" aria-pressed="false">One topic</button></div>
          <select id="qz-topic" aria-label="Topic"></select>
          <span class="muted" id="qz-help"></span></div>
        <div class="qz-guide" id="qz-guide"></div>
        <div id="qz-scope-note">${Atlas.scopeNote("the points the course names, and the exam muscles and bones.", "also the classical points and the rest of Netter's muscles and bones.")}</div>
      </div>
      <div class="study" id="qz-body">
        <div class="stage">
          <div class="find-ask" id="find-ask" aria-hidden="true" hidden></div>
          <div class="figures" id="study-figs"><div id="sf-front"></div><div id="sf-back"></div></div>
          <div class="body3d-view study-3d" id="find-3d" hidden><div class="body3d-canvas" id="find-3d-canvas"></div>${Atlas.TURNS}</div>
          <p class="muted qz-caption" id="qz-caption" hidden></p>
        </div>
        <aside class="panel quiz-card" id="quiz"></aside>
      </div>`;
    const onBg = (x, y, fig) => answerLocate(x, y, fig);
    const figs = [new Atlas.Figure($("#sf-front"), "front", { onBackground: onBg, onPoint: (id) => answerPoint(id) }),
      new Atlas.Figure($("#sf-back"), "back", { onBackground: onBg, onPoint: (id) => answerPoint(id) })];

    /* Without WebGL, questions in words go on without the body, and a muscle's answer shows its picture. */
    const findBody = new Atlas.FindBody($("#find-3d-canvas"), answerFind, without3D);
    $("#find-3d").addEventListener("click", (e) => { const t = e.target.closest("[data-turn]"); if (t) findBody.turn(t.dataset.turn); });

    /* The guide being asked, if any; the way in force (one the subject lacks gives way to Mixed); and the questions to ask from. */
    const guide = () => guideOf(S.what);
    const way = () => (SUBJECTS[S.what].decks[S.way] ? S.way : "mixed");
    function pool() {
      const g = guide();
      if (g) return Atlas.guideCards(g, S.topic).map((c) => cardItem(g, c));
      const { decks } = SUBJECTS[S.what];
      return (decks[way()] || Object.values(decks).flat()).filter((t) => askable(t) && (!S.course || t.exam));
    }
    /* Treatment has one way of asking, so its address names none. */
    const address = () => [S.what, guide() ? S.topic : S.what === "treatment" ? null : way()].filter(Boolean).join("~");

    /* Start a fresh deck from the current pool, or from a given list of items. */
    function newRound(items) {
      S.deck = shuffle(items ? items.slice() : pool());
      S.deckSize = S.deck.length;
      S.round = { right: 0, missed: [] };
      S.done = false;
      S.q = null;
    }
    function distractors(p, n, key) {
      const others = shuffle(Object.values(Atlas.POINTS).filter((q) => (!S.course || Atlas.isCourse(q)) && key(q) !== key(p)));
      const seen = new Set([key(p)]), out = [];
      for (const q of others) { if (!seen.has(key(q))) { seen.add(key(q)); out.push(q); } if (out.length === n) break; }
      return out;
    }

    function pick() {
      if (S.deckMode) {
        /* A skipped question goes to the back of the deck so the round still covers it. */
        if (S.q && !S.answered) S.deck.push(S.q.item);
        return S.deck.shift() || null;
      }
      /* Not the same thing twice running, even asked another way. */
      const all = pool(), fresh = all.filter((t) => !S.q || t.about !== S.q.item.about), ps = fresh.length ? fresh : all;
      return ps[Math.floor(Math.random() * ps.length)];
    }

    /* Some cards can only be asked with a lucky draw of wrong answers, so each gets a few tries. */
    const TRIES = 8;
    function build(item) {
      for (let i = 0; i < TRIES; i++) { const q = item.make(); if (q) return { item, ...q }; }
      return null;
    }

    function next() {
      S.done = false;
      let item = pick(), q = null;
      while (item && !(q = item.p ? askPoint(item) : build(item))) {
        /* A round leaves out a question that can't be asked. */
        if (S.deckMode) { S.deckSize--; S.q = null; }
        item = pick();
      }
      if (!q) return pool().length ? renderSummary() : renderNoBody();
      S.answered = false;
      S.q = q;
      q.shown ??= q.clues ? q.clues.length : 0;
      showStage();
      if (q.find && !S.no3d) findBody.ask(q.find, q.stage);
      renderCard();
    }

    /* Find it and Name it on the 3D body can't be asked where it can't be drawn. */
    const askable = (t) => !S.no3d || Boolean(t.p) || !["find", "name"].includes(t.way);

    /* The 3D body failed to load: go on with the questions that don't need it. */
    function without3D() {
      S.no3d = true;
      const left = S.deck.filter(askable);
      S.deckSize -= S.deck.length - left.length;
      S.deck = left;
      if (!S.q) return;
      if (askable(S.q.item)) { showStage(); renderCard(); return; }
      if (S.deckMode) S.deckSize--;
      S.q = null;
      next();
    }

    function renderNoBody() {
      $("#study-figs").hidden = $("#find-3d").hidden = $("#find-ask").hidden = $("#qz-caption").hidden = true;
      $("#qz-body").classList.add("in-words");
      $("#quiz").innerHTML = `${scoreHTML()}<div class="quiz-q">These questions need the 3D body, and it couldn't load.</div>
        <p style="margin:0">Reload the page to try again, or pick a study guide: its questions are all in words.</p>`;
    }

    /* The figure the question is asked on: the 2D figures, the 3D body, or none. */
    function showStage() {
      const { find, item, stage } = S.q, d3 = Boolean(find) && !S.no3d;
      $("#study-figs").hidden = !item.p;
      $("#find-3d").hidden = !d3;
      $("#find-3d").classList.toggle("is-short", stage !== "find");
      $("#find-ask").hidden = !d3;
      $("#qz-body").classList.toggle("in-words", !item.p && !d3);
      const cap = find && find.kind === "muscle" && d3 && (S.answered || stage !== "blank") && !Atlas.MUSCLES_UNSEEN.has(find.id) ? Atlas.muscleCaption(find.id) : "";
      $("#qz-caption").hidden = !cap;
      $("#qz-caption").textContent = cap;
    }

    /* Draw a point question on the 2D figures, and return it. */
    function askPoint(item) {
      const { p, way: how } = item, q = { item, p };
      figs.forEach((f) => f.svg.querySelectorAll(".pt-label").forEach((t) => (t.style.display = "")));
      figs.forEach((f) => { f.clearOverlay(); f.select(null); f.highlight([], []); f.zoomTo(Atlas.REGIONS.full, false); });
      $("#study-figs").hidden = false;
      figs.forEach((f) => {
        f.setLabels(false);
        f.svg.classList.toggle("hide-off", how !== "name");
        /* In Channel questions the dot's element color would hint at the answer, so it stays neutral until answered. */
        f.svg.classList.toggle("neutral-pts", how === "channel");
      });
      if (how === "find") {
        figs.forEach((f) => { f.filterPoints(() => false); f.setLayer("primary"); f.showChannels(new Set()); });
        q.prompt = `Where is <b class="mono">${esc(Atlas.code(p.id))}</b>?`;
        q.sub = `${esc(Atlas.pointName(p))}${p.ch ? ` · ${esc(Atlas.CHANNELS[p.ch].name)} channel` : ""}. Click the spot on the front or back figure. Bilateral points count on either side.`;
      } else if (how === "name") {
        const view = p.v, f = figs[view === "front" ? 0 : 1];
        figs.forEach((g) => { g.filterPoints((x) => x.id === p.id); g.showChannels(new Set(p.ch ? [p.ch] : [])); g.setLabels(false); });
        f.select(p.id);
        f.svg.classList.remove("show-labels");
        f.ptGroups[p.id].querySelectorAll(".pt-label").forEach((t) => t.style.display = "none");
        const [x, y] = Atlas.positions(p, view)[0];
        f.zoomTo([x - 45, y - 60, 90, 120]);
        q.prompt = "Which point is highlighted?";
        q.opts = shuffle([p, ...distractors(p, 3, (x) => x.id)]).map((o) => ({ ok: o.id === p.id, id: o.id, label: Atlas.pointLabel(o.id) }));
      } else if (how === "clues") {
        /* Clues: course notes (and under Everything, actions) in random order, then the location as the strongest hint. */
        const notes = shuffle(pointNotes(p));
        q.clues = [...notes, ...pointWhere(p)].map((t) => mask(t, p));
        q.shown = Math.min(2, q.clues.length);
        q.prompt = "Which point is this?";
        q.sub = "Its four candidates are marked on the body. Hover an answer to see where it is.";
        q.opts = shuffle([p, ...distractors(p, 3, (x) => x.id)]).map((o) => ({ ok: o.id === p.id, id: o.id, label: Atlas.pointLabel(o.id) }));
        const ids = q.opts.map((o) => o.id);
        const chs = [...new Set(ids.map((id) => Atlas.POINTS[id].ch).filter(Boolean))];
        figs.forEach((g) => { g.filterPoints((x) => ids.includes(x.id)); g.showChannels(new Set(chs)); g.setLabels(true); });
      } else {
        /* The point's code, and some course names (Lung 1), name its channel, so the question points at it instead. */
        q.prompt = "Which channel is the marked point on?";
        const chs = shuffle(Object.keys(Atlas.CHANNELS).filter((c) => c !== p.ch)).slice(0, 3);
        q.opts = shuffle([p.ch, ...chs]).map((c) => ({ ok: c === p.ch, ch: c, label: `${Atlas.CHANNELS[c].name}${Atlas.CHANNELS[c].el ? ` (${Atlas.ELEMENTS[Atlas.CHANNELS[c].el].name})` : ""}` }));
        const notes = shuffle(pointNotes(p));
        q.clues = [...pointWhere(p), ...notes].map((t) => maskChannel(mask(t, p), p.ch));
        q.shown = Math.min(2, q.clues.length);
        q.sub = "The point is marked on the body with the four candidate channels drawn. Hover an answer to trace that channel.";
        figs.forEach((g) => {
          g.filterPoints((x) => x.id === p.id);
          g.showChannels(new Set(q.opts.map((o) => o.ch)));
          if (g.ptGroups[p.id]) g.ptGroups[p.id].querySelectorAll(".pt-label").forEach((t) => (t.style.display = "none"));
        });
      }
      return q;
    }

    function score(ok) {
      S.total++; if (ok) { S.right++; S.streak++; } else S.streak = 0;
      if (ok) S.round.right++; else S.round.missed.push(S.q.item);
      if (S.streak > S.best) { S.best = S.streak; Atlas.store.set("best", S.best); }
      S.answered = true;
    }

    function answerLocate(x, y, fig) {
      if (!S.q || !S.q.p || S.q.item.way !== "find" || S.answered) return;
      const p = S.q.p;
      const pos = Atlas.positions(p, fig.view);
      const d = pos.length ? Math.min(...pos.map(([px, py]) => Math.hypot(px - x, py - y))) : Infinity;
      const ok = d <= HIT;
      score(ok);
      fig.mark(x, y, ok ? "var(--good)" : "var(--bad)");
      figs.forEach((f) => {
        f.svg.classList.remove("hide-off");
        f.showChannels(new Set(p.ch ? [p.ch] : []));
        f.filterPoints((q) => q.id === p.id);
        f.select(p.id);
        f.highlight(p.ch ? [p.ch] : [], [p.id]);
      });
      S.q.fb = ok ? { ok, t: "Right on it." }
        : { ok, t: pos.length ? `About ${Math.max(1, Math.round(d * 0.27))} cm off at life size. It is the ringed dot.` : `This point is on the ${p.v} view. It is the ringed dot.` };
      renderCard();
    }

    /* Clicking a candidate point on the body answers a From clues question. */
    function answerPoint(id) {
      if (!S.q || !S.q.p || S.q.item.way !== "clues" || S.answered) return;
      const i = S.q.opts.findIndex((o) => o.id === id);
      if (i >= 0) answerOpt(i);
    }

    /* A click on the Find it body, or Show me, which counts as a miss. */
    function answerFind(fb) {
      if (S.answered || !S.q || S.q.stage !== "find") return;
      score(fb.ok);
      S.q.fb = fb;
      S.q.moreHtml = S.q.more(fb.wrong);
      findBody.reveal(!fb.ok);
      renderCard();
    }

    function answerOpt(i) {
      if (S.answered) return;
      const q = S.q, o = q.opts[i], how = q.item.way;
      score(o.ok);
      q.picked = i;
      q.fb = { ok: o.ok, t: o.ok ? "Correct." : "" }; // on a miss, the marked options already say it
      if (q.more) q.moreHtml = q.more(o.ok ? null : o.of);
      if (q.find) {
        findBody.reveal();
        showStage();
        if (S.no3d && q.find.kind === "muscle" && Atlas.MUSCLE_THUMBS.has(q.find.id)) {
          const { n } = MUSCLES.find((m) => m.id === q.find.id);
          q.moreHtml = `<img class="mq-thumb" src="models/thumbs/${q.find.id}.webp" alt="${esc(n)} highlighted on the 3D body" width="132" height="132">${q.moreHtml}`;
        }
      }
      if (q.p) {
        figs.forEach((f) => f.svg.classList.remove("neutral-pts"));
        if (how !== "name") figs.forEach((f) => { f.select(q.p.id); f.highlight(q.p.ch ? [q.p.ch] : [], [q.p.id]); });
        if (how !== "clues") figs.forEach((f) => f.ptGroups && f.ptGroups[q.p.id] && f.ptGroups[q.p.id].querySelectorAll(".pt-label").forEach((t) => t.style.display = ""));
      }
      renderCard();
    }

    function renderCard() {
      const q = S.q, p = q.p;
      const opts = q.opts ? `<div class="options">${q.opts.map((o, i) => {
        const cls = S.answered ? (o.ok ? "right" : q.picked === i ? "wrong" : "") : "";
        return `<button data-o="${i}" class="${cls}" ${S.answered ? "disabled" : ""}>${esc(o.label)}</button>`;
      }).join("")}</div>` : "";
      const seen = S.deckSize - S.deck.length;
      /* With Mixed, which way this one is asked; with a whole guide, its topic. */
      const tag = guide() ? (S.topic ? "" : q.tag) : way() === "mixed" && WAYS[q.item.way] ? WAYS[q.item.way][0] : "";
      $("#quiz").innerHTML = `
        ${scoreHTML()}
        ${S.deckMode ? `<div class="d-section"><span class="eyebrow">Question ${seen} of ${S.deckSize}</span>
          <div class="progress"><span style="width:${(seen / S.deckSize) * 100}%"></span></div></div>` : ""}
        ${tag ? `<span class="qz-tag">${esc(tag)}</span>` : ""}
        <div class="quiz-q">${q.prompt}</div>
        ${q.note ? `<p class="muted" style="margin:0">${esc(q.note)}</p>` : ""}
        ${q.rows ? factRows(q.rows) : ""}
        ${q.clues ? `<ol class="clues">${q.clues.slice(0, S.answered ? q.clues.length : q.shown).map((c) => `<li>${esc(c)}</li>`).join("")}</ol>
          ${!S.answered && q.shown < q.clues.length ? `<div><button class="btn ghost" id="q-clue" type="button">Show another clue</button></div>` : ""}` : ""}
        ${q.sub ? `<p style="margin:0"${q.clues ? ' class="muted"' : ""}>${q.sub}</p>` : ""}
        ${q.peek && !S.answered && !S.no3d ? `<div><button class="chip" id="q-show" type="button">Show on the body</button></div>` : ""}
        ${q.stage === "find" && !S.answered ? `<div><button class="chip" id="q-tell" type="button">Show me where</button></div>` : ""}
        ${opts}
        ${S.answered ? `${q.fb.t ? `<div class="feedback ${q.fb.ok ? "ok" : "no"}">${esc(q.fb.t)}</div>` : ""}
          ${q.moreHtml || `<div class="d-section"><h4>${esc(Atlas.pointLabel(p.id))}</h4>${pointWhere(p).map((t) => `<p style="margin:0">${esc(t)}</p>`).join("")}
          ${p.course && p.course[0] ? `<div class="course-note">${esc(p.course[0].t)}<div class="src">${esc(p.course[0].ref)}</div></div>` : ""}
          <div><button class="pt" data-pt="${p.id}">Open ${esc(Atlas.code(p.id))} in the Atlas</button></div></div>`}` : ""}
        <div class="kata-nav"><button class="btn" id="q-next">${S.answered ? "Next question" : "Skip"}</button></div>`;
      /* Where the card sits below the body, as on a phone, the question shows above it too. */
      if (q.find) $("#find-ask").innerHTML = `<span>${q.prompt}</span>${S.answered && q.fb.t ? `<span class="feedback ${q.fb.ok ? "ok" : "no"}">${esc(q.fb.t)}</span>` : ""}`;
      $("#quiz").querySelectorAll("[data-o]").forEach((b) => {
        b.addEventListener("click", () => answerOpt(Number(b.dataset.o)));
        const o = q.opts[Number(b.dataset.o)];
        if (S.answered || !(o.id || o.ch)) return;
        /* From clues answers light up a candidate point; Channel answers trace a candidate channel. */
        const on = () => figs.forEach((f) => (o.id ? f.highlight([], [o.id]) : f.highlight([o.ch], [q.p.id])));
        b.addEventListener("mouseenter", on);
        b.addEventListener("focus", on);
        b.addEventListener("mouseleave", () => figs.forEach((f) => f.highlight([], [])));
      });
      const show = $("#q-show");
      if (show) show.addEventListener("click", () => { q.peek = false; q.stage = "name"; show.remove(); showStage(); findBody.ask(q.find, "name"); });
      const tell = $("#q-tell");
      if (tell) tell.addEventListener("click", () => answerFind({ ok: false, t: "Here it is." }));
      const clue = $("#q-clue");
      if (clue) clue.addEventListener("click", () => { q.shown++; renderCard(); });
      $("#q-next").addEventListener("click", next);
    }

    function scoreHTML() {
      return `<div class="score"><div><b>${S.right}/${S.total}</b><span class="muted">correct</span></div><div><b>${S.streak}</b><span class="muted">streak</span></div><div><b>${S.best}</b><span class="muted">best</span></div></div>`;
    }

    /* End of a deck round: score, the points missed, and what to do next. */
    function renderSummary() {
      S.done = true;
      S.q = null;
      figs.forEach((f) => { f.clearOverlay(); f.select(null); f.highlight([], []); f.filterPoints(() => true); f.showChannels(null); f.svg.classList.remove("hide-off"); });
      $("#study-figs").hidden = $("#find-3d").hidden = $("#find-ask").hidden = $("#qz-caption").hidden = true;
      $("#qz-body").classList.add("in-words");
      const missed = [...new Set(S.round.missed)], mixed = !guide() && way() === "mixed";
      const pct = S.deckSize ? Math.round((S.round.right / S.deckSize) * 100) : 0;
      $("#quiz").innerHTML = `
        ${scoreHTML()}
        <div class="eyebrow">Round complete</div>
        <div class="quiz-q">${S.round.right} of ${S.deckSize} right (${pct}%)</div>
        ${missed.length
          ? `<div class="d-section"><h4>Missed (${missed.length})</h4><div class="chips">${missed.map((t) => {
            const name = esc(t.miss) + (mixed && WAYS[t.way] ? ` <span class="muted">${WAYS[t.way][0]}</span>` : "");
            return t.p ? `<button class="chip" data-pt="${t.p.id}">${name}</button>` : t.card ? `<a class="chip" href="${esc(t.card.open)}">${name}</a>` : `<span class="chip">${name}</span>`;
          }).join("")}</div></div>`
          : `<div class="feedback ok">A clean round. Every question right.</div>`}
        <div class="kata-nav">
          ${missed.length ? `<button class="btn" id="q-missed">Practice the ${missed.length} missed</button>` : ""}
          <button class="btn ${missed.length ? "ghost" : ""}" id="q-round">Start a new round</button>
          ${guide() && missed.length ? `<button class="btn ghost" id="q-review">Add the ${missed.length} missed to your review</button>` : ""}
        </div><p class="muted" id="q-said" role="status" style="margin:0"></p>`;
      const rv = $("#q-review");
      if (rv) rv.addEventListener("click", () => {
        missed.forEach((t) => Atlas.progress.rate(t.card.key, false));
        rv.disabled = true;
        $("#q-said").textContent = `Added. ${missed.length === 1 ? "It comes" : "They come"} back in tomorrow's review.`;
      });
      const m = $("#q-missed");
      if (m) m.addEventListener("click", () => { newRound(missed); next(); });
      $("#q-round").addEventListener("click", () => { newRound(); next(); });
    }

    /* Clear the session counts and the saved best streak, and restart any deck. */
    function reset() {
      Object.assign(S, { right: 0, total: 0, streak: 0, best: 0 });
      Atlas.store.set("best", 0);
      if (S.deckMode) newRound();
      S.q = null;
      next();
    }

    /* Light the choices made, and show the second row that goes with them. */
    function renderNav() {
      const g = guide(), side = g ? "guide" : "subject", press = (el, on) => el.setAttribute("aria-pressed", String(on));
      $("#qz-nav").querySelectorAll("[data-what]").forEach((b) => press(b, b.dataset.what === S.what));
      $("#qz-nav").querySelectorAll("[data-side]").forEach((b) => press(b, b.dataset.side === side));
      $("#qz-nav").querySelectorAll("[data-group]").forEach((x) => x.classList.toggle("is-off", x.dataset.group !== side));
      const decks = g ? {} : SUBJECTS[S.what].decks, ways = Object.keys(decks).length > 1;
      $("#qz-ways").hidden = !ways;
      $("#qz-ways").querySelectorAll("[data-way]").forEach((b) => { const k = b.dataset.way; b.hidden = k !== "mixed" && !decks[k]; press(b, ways && k === way()); });
      $("#qz-scope").hidden = $("#qz-guide").hidden = !g;
      $("#qz-scope-note").hidden = Boolean(g) || S.what === "treatment" || S.what === "landmarks" || S.what === "organs";
      $("#qz-topic").hidden = !g || !S.topic;
      $("#qz-help").textContent = !g ? SUBJECTS[S.what].help || WAYS[way()][1] : S.topic ? "" : "Questions from every topic in the guide, shuffled.";
      if (!g) return;
      $("#qz-scope").querySelectorAll("button").forEach((b) => press(b, (b.dataset.scopeOf === "one") === Boolean(S.topic)));
      $("#qz-topic").innerHTML = Atlas.guideTopics(g).map((t) => `<option value="${t.id}"${t.id === S.topic ? " selected" : ""}>${esc(t.t)}</option>`).join("");
      $("#qz-guide").innerHTML = `<span class="src">Study guide: ${esc(g.ref)}</span><a href="#sg-${g.id}${S.topic ? "~" + S.topic : ""}">Open the study guide</a>`;
    }
    /* Take a pick and ask from it; a link's pick is already in the address. */
    function choosePick(pick, linked = false) {
      Object.assign(S, pick);
      S.last[guide() ? "guide" : "subject"] = S.what;
      if (!linked) Atlas.setHash("quiz-" + address());
      renderNav();
      if (S.deckMode) newRound();
      next();
    }
    const firstTopic = () => Atlas.guideTopics(guide())[0].id;
    $("#qz-nav").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || b.getAttribute("aria-pressed") === "true") return;
      const { what, side, way: w, scopeOf } = b.dataset;
      if (what) choosePick({ what, topic: null });
      else if (side) choosePick({ what: S.last[side], topic: null });
      else if (w) choosePick({ way: w });
      else if (scopeOf) choosePick({ topic: scopeOf === "one" ? firstTopic() : null });
    });
    $("#qz-topic").addEventListener("change", (e) => choosePick({ topic: e.target.value }));
    goHook = (arg) => {
      const [what, sub] = String(arg || "").split("~"), g = guideOf(what);
      const pick = g ? { what, topic: Atlas.guideTopics(g).some((t) => t.id === sub) ? sub : null }
        : SUBJECTS[what] ? { what, topic: null, way: WAYS[sub] ? sub : S.way } : {};
      const same = Object.entries(pick).every(([k, v]) => S[k] === v);
      if (same && (S.q || S.done)) renderNav(); else choosePick(pick, true);
    };
    document.addEventListener("scopechange", (e) => {
      S.course = e.detail;
      if (guide()) return; // the guides always ask course material
      if (S.deckMode) newRound();
      next();
    });
    $("#study-deck").checked = S.deckMode;
    $("#study-deck").addEventListener("change", (e) => {
      S.deckMode = e.target.checked;
      Atlas.store.set("deck", S.deckMode);
      if (S.deckMode) newRound();
      next();
    });
    $("#study-reset").addEventListener("click", reset);
    document.addEventListener("keydown", (e) => {
      if (!$("#view-study").classList.contains("active") || e.target.matches("input, select")) return;
      if (e.key === "Enter" && !e.target.closest("button, a") && S.answered && !S.done) next();
      if (S.q && S.q.opts && !S.answered && /^[1-4]$/.test(e.key)) answerOpt(Number(e.key) - 1);
    });
  };
})();
