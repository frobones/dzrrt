/*
 * Study view: four quiz modes built from the point data, one on treatments, one on the
 * muscles, one on finding structures on the 3D body, and one for the DZRSI written exam.
 *   locate    - click where the point is on the body
 *   name      - name the highlighted point
 *   function  - which point matches this description
 *   channel   - which channel a point belongs to
 *   treatment - which Seifukujitsu art, handout zone or approach goes with a condition
 *   muscles   - name the muscle from its origin, insertion and action, or pick its action
 *               (Netter chapter 3), on the 3D body
 *   find      - click where a landmark, bone or organ is on the 3D body (find.js)
 *   dzrsi     - Standards of Practice and AJJF and DZRSI History (Atlas.DZRSI.questions)
 *
 * Questions are random by default. Deck mode instead deals every point in the pool
 * once, in shuffled order, and ends the round with a score and the points missed.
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
      opts: choose(a, others(ARTS.filter(notTwin(a)), a, (x) => x.en), (x) => x.en), more: artMore(a) }) })),
    ...ARTS.map((a) => ({ id: `art-jp-${a.n}`, miss: `The art for ${a.en.toLowerCase()}`, make: () => ({
      prompt: `Which Seifukujitsu art addresses <b>${esc(a.en.toLowerCase())}</b>?`,
      opts: choose(a, others(ARTS.filter(notTwin(a)), a, artName), artName), more: artMore(a) }) })),
    ...ARTS.filter((a) => a.n !== 2).map((a) => ({ id: `art-areas-${a.n}`, miss: `${artName(a)}: its areas`, make: () => ({
      prompt: "Which art works these areas?", clues: a.areas,
      opts: choose(a, others(ARTS.filter(notTwin(a)), a, artName), (x) => `${artName(x)} · ${x.en}`), more: artMore(a) }) })),
    ...EMO.map((x) => ({ id: `emo-zone-${x[0]}`, miss: `${x[1].e}: zone`, make: () => ({
      prompt: `Which zone does the handout work for <b>${esc(x[1].e.toLowerCase())}</b>?`,
      opts: choose(x, others(EMO, x, (y) => y[1].zone), (y) => y[1].zone), more: emoMore(x) }) })),
    ...EMO.map((x) => ({ id: `emo-pts-${x[0]}`, miss: `${x[1].e}: points`, make: () => ({
      prompt: `Which points does the handout use for <b>${esc(x[1].e.toLowerCase())}</b>?`,
      opts: choose(x, others(EMO, x, (y) => y[1].pts.join(" ")), (y) => y[1].pts.map(Atlas.code).join(", ")), more: emoMore(x) }) })),
    ...EMO.map((x) => ({ id: `emo-tx-${x[0]}`, miss: `${x[1].e}: approach`, make: () => ({
      prompt: `Which DZRRT approach does the handout give for <b>${esc(x[1].e.toLowerCase())}</b>?`,
      opts: choose(x, others(EMO, x, (y) => y[1].tx), (y) => y[1].tx), more: emoMore(x) }) })),
    ...PAIN.map((t) => ({ id: `pain-type-${t.k}`, miss: `Recognize ${t.k.toLowerCase()} pain`, make: () => ({
      prompt: "Which type of pain is this?",
      rows: [["Feels", t.feel], ["Worse", t.worse], ...(t.better ? [["Better", t.better]] : [])].map(([k, v]) => [k, v.replace(new RegExp(`\\b${t.k}\\w*`, "gi"), "____")]),
      opts: choose(t, others(PAIN, t, (y) => y.k), (y) => `${y.k} pain`), more: painMore(t) }) })),
    ...PAIN.map((t) => ({ id: `pain-tx-${t.k}`, miss: `${t.k} pain: approach`, make: () => ({
      prompt: `How does the handout approach <b>${esc(t.k.toLowerCase())}</b> pain?`,
      opts: choose(t, others(PAIN, t, (y) => y.tx), (y) => y.tx), more: painMore(t) }) })),
  ];
  /* Standards and History questions are written out in data/dzrsi.js; each answer shows where it comes from. */
  const DZRSI = Atlas.DZRSI.questions.map((d) => ({ id: d.id, miss: d.q, make: () => ({
    prompt: esc(d.q), opts: choose(d.a, shuffle(d.x.slice()), (x) => x),
    more: `<div class="course-note">${esc(d.a)}<div class="src">${d.part === "history" ? "History" : "Standards of Practice"} · Handbook ${esc(d.ref)}</div></div>
      <div><button class="pt" data-view="dzrsi">Open the Standards and History page</button></div>` }) }));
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
  const muscleMore = (m, wrong, byAction) => `${wrong ? `<div class="wrong-pick">
      <h4><span aria-hidden="true">✕</span> ${byAction ? `Your pick is what ${esc(wrong.n)} does` : `Your pick: ${esc(wrong.n)}`}</h4>
      ${factRows([["Origin", wrong.o], ["Insertion", wrong.i], ...(byAction ? [] : [["Action", wrong.a]])])}
      <div class="src">Netter plate ${esc(wrong.plate)}</div></div>` : ""}
    <div class="d-section"><h4>More on ${esc(m.n)}</h4>
      ${[m.note, m.chart].filter(Boolean).map((t) => `<p style="margin:0">${esc(t)}</p>`).join("")}
      <p style="margin:0"><b>Nerve:</b> ${esc(m.nerve)}.</p>
      <div class="src">Netter plate ${esc(m.plate)}</div>
      <div><button class="pt" data-muscle="${m.id}">Open ${esc(m.n)} in Anatomy</button></div></div>`;
  const MUSCLE_NAME = MUSCLES.map((m) => ({ id: `mn-${m.id}`, exam: Boolean(m.exam), miss: m.n, make: () => ({
    prompt: "Which muscle is this?", muscle: m, hidden: true,
    rows: [["Origin", m.o], ["Insertion", m.i], ["Action", m.a]].map(([k, v]) => [k, maskMuscle(v, m)]),
    opts: choose(m, muscleOthers(m, false), (x) => x.n) }) }));
  const MUSCLE_ACTION = MUSCLES.map((m) => ({ id: `ma-${m.id}`, exam: Boolean(m.exam), miss: `${m.n}: its action`, make: () => ({
    prompt: `What does <b>${esc(m.n)}</b> do?`, muscle: m, hidden: false,
    rows: [["Origin", m.o], ["Insertion", m.i]],
    opts: choose(m, muscleOthers(m, true), (x) => x.a) }) }));
  /* Modes that ask written questions instead of pointing at the 2D body. Treatments and DZRSI are all course material. */
  for (const t of [...TREATMENTS, ...DZRSI]) t.exam = true;
  const DECKS = { treatment: TREATMENTS, dzrsi: DZRSI, "muscles-name": MUSCLE_NAME, "muscles-action": MUSCLE_ACTION,
    ...Object.fromEntries(Object.entries(Atlas.FIND).map(([k, items]) => [`find-${k}`, items])) };
  const deckById = Object.fromEntries(Object.entries(DECKS).map(([m, items]) => [m, Object.fromEntries(items.map((t) => [t.id, t]))]));
  Atlas.TREATMENT_QUESTIONS = TREATMENTS.length;
  /* Open the Study view in a given mode; the view sets the real hook once it has been built. */
  let modeHook = null;
  Atlas.setStudyMode = (m) => { if (modeHook) modeHook(m); };

  /* Hide a channel's names too, for Channel questions. */
  function maskChannel(text, code) {
    const ch = Atlas.CHANNELS[code];
    const words = [ch.name, code, ...(ch.alias || "").split(/[\/,]/), ...ch.name.split(" ").filter((w) => w.length > 4)]
      .map((w) => w.trim()).filter(Boolean).sort((a, b) => b.length - a.length)
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    return words.reduce((t, w) => t.replace(new RegExp(`\\b${w}\\b`, "gi"), "____"), text);
  }

  Atlas.views.study = function () {
    const root = $("#view-study");
    const S = {
      mode: "locate", mkind: "name", fkind: "landmark", course: Atlas.examOnly(), no3d: false, q: null, right: 0, total: 0, streak: 0, best: Atlas.store.get("best", 0), answered: false,
      deckMode: Atlas.store.get("deck", false), deck: [], deckSize: 0, round: { right: 0, missed: [] }, done: false,
    };
    root.innerHTML = `
      <p class="view-intro">Practice until the points feel obvious. Locate builds the map in your hands, Name and Channel build recall, and Function connects each point to what it does. Treatment asks which Seifukujitsu art, handout zone or approach goes with a condition. Muscles names a muscle from its origin, insertion and action, or asks what it does, on the 3D body. Find it names a landmark, bone or organ for you to click on the 3D body. Standards &amp; History asks about Standards of Practice and the AJJF and DZRSI history. Turn on <b>Every question once</b> to work through the whole pool without repeats. Your best streak is saved in this browser.</p>
      <div class="study">
        <div class="stage">
          <div class="stage-bar">
            <div class="seg" id="mode">
              <button data-m="locate" aria-pressed="true">Locate</button><button data-m="name" aria-pressed="false">Name</button>
              <button data-m="function" aria-pressed="false">Function</button><button data-m="channel" aria-pressed="false">Channel</button>
              <button data-m="treatment" aria-pressed="false">Treatment</button><button data-m="muscles" aria-pressed="false">Muscles</button>
              <button data-m="find" aria-pressed="false">Find it</button>
              <button data-m="dzrsi" aria-pressed="false">Standards &amp; History</button>
            </div>
            <div class="seg" id="mq-kind" role="group" aria-label="Muscle question" hidden>
              <button data-k="name" aria-pressed="true">Name the muscle</button><button data-k="action" aria-pressed="false">Pick the action</button>
            </div>
            <div class="seg" id="fq-kind" role="group" aria-label="What to find" hidden>
              <button data-k="landmark" aria-pressed="true">Landmarks</button><button data-k="bone" aria-pressed="false">Bones</button><button data-k="organ" aria-pressed="false">Organs</button>
            </div>
            <div class="chips" style="align-items:center;gap:14px">
              <label class="toggle"><input type="checkbox" id="study-deck"> Every question once</label>
              <button class="btn ghost" id="study-reset" type="button">Reset score</button>
            </div>
            ${Atlas.scopeNote("the points the course names, and the exam muscles and bones.", "also the classical points and the rest of Netter's muscles and bones.")}
          </div>
          <div class="figures" id="study-figs"><div id="sf-front"></div><div id="sf-back"></div></div>
          <div class="body3d-view study-3d" id="study-3d" hidden><div class="body3d-canvas" id="study-3d-canvas"></div>${Atlas.TURNS}</div>
          <div class="find-ask" id="find-ask" aria-hidden="true" hidden></div>
          <div class="body3d-view study-3d" id="find-3d" hidden><div class="body3d-canvas" id="find-3d-canvas"></div>${Atlas.TURNS}</div>
        </div>
        <aside class="panel quiz-card" id="quiz"></aside>
      </div>`;
    const onBg = (x, y, fig) => answerLocate(x, y, fig);
    const figs = [new Atlas.Figure($("#sf-front"), "front", { onBackground: onBg, onPoint: (id) => answerPoint(id) }),
      new Atlas.Figure($("#sf-back"), "back", { onBackground: onBg, onPoint: (id) => answerPoint(id) })];

    const findBody = new Atlas.FindBody($("#find-3d-canvas"), answerFind);
    $("#find-3d").addEventListener("click", (e) => { const t = e.target.closest("[data-turn]"); if (t) findBody.turn(t.dataset.turn); });

    /* The deck the mode asks from, if any: muscles and find have one per question kind. */
    const deckKey = () => ({ muscles: `muscles-${S.mkind}`, find: `find-${S.fkind}` }[S.mode] || S.mode);
    /* Channel questions need a channel, so extra points sit that mode out. */
    const pool = () => (DECKS[deckKey()] ? DECKS[deckKey()].filter((t) => !S.course || t.exam)
      : Object.values(Atlas.POINTS).filter((p) => (!S.course || Atlas.isCourse(p)) && (S.mode !== "channel" || p.ch)));
    const itemById = (id) => (DECKS[deckKey()] ? deckById[deckKey()][id] : Atlas.POINTS[id]);

    /* The muscle questions' 3D body, made on first use; without WebGL the answer shows the muscle's picture. */
    let viewer = null;
    function body3d() {
      if (!viewer) {
        viewer = Atlas.load3D($("#study-3d-canvas"), { quiet: true, only3d: true }).then((v) => {
          if (!v) { S.no3d = true; return null; }
          return v.loaded.then((ok) => { if (!ok) { S.no3d = true; return null; } v.setFade(true); return v; });
        });
        $("#study-3d").addEventListener("click", (e) => {
          const t = e.target.closest("[data-turn]");
          if (t) viewer.then((v) => v && v.view(t.dataset.turn === "reset" ? "front" : t.dataset.turn));
        });
      }
      return viewer;
    }
    /* The muscle asked about, lit with its attachments once it may be seen; a blank body before. */
    function showMuscle(q) {
      body3d().then((v) => {
        if (!v || S.q !== q) return;
        const m = q.hidden && !S.answered ? null : q.muscle;
        v.focusMuscle(m ? m.id : null, { side: m && m.v });
        if (!m) v.view("front");
      });
    }
    /* The id of the asked item: a point, or a treatment question. */
    const qid = (q) => (q.p ? q.p.id : q.item.id);

    /* Start a fresh deck from the current pool, or from a given list of point ids. */
    function newRound(ids) {
      S.deck = shuffle(ids ? ids.slice() : pool().map((p) => p.id));
      S.deckSize = S.deck.length;
      S.round = { right: 0, missed: [] };
      S.done = false;
      S.q = null;
    }
    function distractors(p, n, key) {
      const others = shuffle(pool().filter((q) => q.id !== p.id && key(q) !== key(p)));
      const seen = new Set([key(p)]), out = [];
      for (const q of others) { if (!seen.has(key(q))) { seen.add(key(q)); out.push(q); } if (out.length === n) break; }
      return out;
    }

    function pick() {
      if (S.deckMode) {
        /* A skipped point goes to the back of the deck so the round still covers it. */
        if (S.q && !S.answered) S.deck.push(qid(S.q));
        return S.deck.length ? itemById(S.deck.shift()) : null;
      }
      const ps = pool();
      let p = ps[Math.floor(Math.random() * ps.length)];
      if (S.q && ps.length > 1) while (p.id === qid(S.q)) p = ps[Math.floor(Math.random() * ps.length)];
      return p;
    }

    function next() {
      const p = pick();
      if (!p) return renderSummary();
      S.answered = false;
      if (DECKS[deckKey()]) {
        $("#study-figs").hidden = true;
        S.q = { item: p, ...p.make() };
        S.q.shown = S.q.clues ? S.q.clues.length : 0;
        $("#study-3d").hidden = !S.q.muscle || S.no3d;
        $("#find-3d").hidden = $("#find-ask").hidden = !S.q.find;
        if (S.q.muscle) showMuscle(S.q);
        if (S.q.find) findBody.ask(S.q.find);
        renderCard();
        return;
      }
      $("#study-3d").hidden = $("#find-3d").hidden = $("#find-ask").hidden = true;
      const q = { p };
      figs.forEach((f) => f.svg.querySelectorAll(".pt-label").forEach((t) => (t.style.display = "")));
      figs.forEach((f) => { f.clearOverlay(); f.select(null); f.highlight([], []); f.zoomTo(Atlas.REGIONS.full, false); });
      $("#study-figs").hidden = false;
      figs.forEach((f) => {
        f.setLabels(false);
        f.svg.classList.toggle("hide-off", S.mode !== "name");
        /* In Channel questions the dot's element color would hint at the answer, so it stays neutral until answered. */
        f.svg.classList.toggle("neutral-pts", S.mode === "channel");
      });
      if (S.mode === "locate") {
        figs.forEach((f) => { f.filterPoints(() => false); f.setLayer("primary"); f.showChannels(new Set()); });
        q.prompt = `Where is <b class="mono">${esc(Atlas.code(p.id))}</b>?`;
        q.sub = `${esc(Atlas.pointName(p))}${p.ch ? ` · ${esc(Atlas.CHANNELS[p.ch].name)} channel` : ""}. Click the spot on the front or back figure. Bilateral points count on either side.`;
      } else if (S.mode === "name") {
        const view = p.v, f = figs[view === "front" ? 0 : 1];
        figs.forEach((g) => { g.filterPoints((x) => x.id === p.id); g.showChannels(new Set(p.ch ? [p.ch] : [])); g.setLabels(false); });
        f.select(p.id);
        f.svg.classList.remove("show-labels");
        f.ptGroups[p.id].querySelectorAll(".pt-label").forEach((t) => t.style.display = "none");
        const [x, y] = Atlas.positions(p, view)[0];
        f.zoomTo([x - 45, y - 60, 90, 120]);
        q.prompt = "Which point is highlighted?";
        q.opts = shuffle([p, ...distractors(p, 3, (x) => x.id)]).map((o) => ({ ok: o.id === p.id, id: o.id, label: Atlas.pointLabel(o.id) }));
      } else if (S.mode === "function") {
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
      S.q = q;
      renderCard();
    }

    function score(ok) {
      S.total++; if (ok) { S.right++; S.streak++; } else S.streak = 0;
      if (ok) S.round.right++; else S.round.missed.push(qid(S.q));
      if (S.streak > S.best) { S.best = S.streak; Atlas.store.set("best", S.best); }
      S.answered = true;
    }

    function answerLocate(x, y, fig) {
      if (S.mode !== "locate" || S.answered) return;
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

    /* Clicking a candidate point on the body answers a Function question. */
    function answerPoint(id) {
      if (S.mode !== "function" || S.answered || !S.q || !S.q.opts) return;
      const i = S.q.opts.findIndex((o) => o.id === id);
      if (i >= 0) answerOpt(i);
    }

    /* A click on the Find it body, or Show me, which counts as a miss. */
    function answerFind(fb) {
      if (S.answered || !S.q || !S.q.find) return;
      score(fb.ok);
      S.q.fb = fb;
      S.q.more = S.q.more();
      findBody.reveal(!fb.ok);
      renderCard();
    }

    function answerOpt(i) {
      if (S.answered) return;
      const o = S.q.opts[i];
      score(o.ok);
      S.q.picked = i;
      S.q.fb = { ok: o.ok, t: o.ok ? "Correct." : "" }; // on a miss, the marked options already say it
      figs.forEach((f) => f.svg.classList.remove("neutral-pts"));
      if (S.q.muscle) {
        S.q.more = muscleMore(S.q.muscle, o.ok ? null : o.of, S.mkind === "action");
        showMuscle(S.q);
        if (S.no3d && Atlas.MUSCLE_THUMBS.has(S.q.muscle.id)) {
          S.q.more = `<img class="mq-thumb" src="models/thumbs/${S.q.muscle.id}.webp" alt="${esc(S.q.muscle.n)} highlighted on the 3D body" width="132" height="132">${S.q.more}`;
        }
      }
      if (S.mode === "function" || S.mode === "channel") figs.forEach((f) => { f.select(S.q.p.id); f.highlight(S.q.p.ch ? [S.q.p.ch] : [], [S.q.p.id]); });
      if (S.mode === "name" || S.mode === "channel") figs.forEach((f) => f.ptGroups && f.ptGroups[S.q.p.id] && f.ptGroups[S.q.p.id].querySelectorAll(".pt-label").forEach((t) => t.style.display = ""));
      renderCard();
    }

    function renderCard() {
      const q = S.q, p = q.p;
      const opts = q.opts ? `<div class="options">${q.opts.map((o, i) => {
        const cls = S.answered ? (o.ok ? "right" : q.picked === i ? "wrong" : "") : "";
        return `<button data-o="${i}" class="${cls}" ${S.answered ? "disabled" : ""}>${esc(o.label)}</button>`;
      }).join("")}</div>` : "";
      const seen = S.deckSize - S.deck.length;
      $("#quiz").innerHTML = `
        ${scoreHTML()}
        ${S.deckMode ? `<div class="d-section"><span class="eyebrow">${DECKS[deckKey()] ? "Question" : "Point"} ${seen} of ${S.deckSize}</span>
          <div class="progress"><span style="width:${(seen / S.deckSize) * 100}%"></span></div></div>` : ""}
        <div class="quiz-q">${q.prompt}</div>
        ${q.rows ? factRows(q.rows) : ""}
        ${q.clues ? `<ol class="clues">${q.clues.slice(0, S.answered ? q.clues.length : q.shown).map((c) => `<li>${esc(c)}</li>`).join("")}</ol>
          ${!S.answered && q.shown < q.clues.length ? `<div><button class="btn ghost" id="q-clue" type="button">Show another clue</button></div>` : ""}` : ""}
        ${q.sub ? `<p style="margin:0"${q.clues ? ' class="muted"' : ""}>${q.sub}</p>` : ""}
        ${q.muscle && q.hidden && !S.answered && !S.no3d ? `<div><button class="chip" id="q-show" type="button">Show on the body</button></div>` : ""}
        ${q.find && !S.answered ? `<div><button class="chip" id="q-tell" type="button">Show me where</button></div>` : ""}
        ${opts}
        ${S.answered ? `${q.fb.t ? `<div class="feedback ${q.fb.ok ? "ok" : "no"}">${esc(q.fb.t)}</div>` : ""}
          ${q.more || `<div class="d-section"><h4>${esc(Atlas.pointLabel(p.id))}</h4>${pointWhere(p).map((t) => `<p style="margin:0">${esc(t)}</p>`).join("")}
          ${p.course && p.course[0] ? `<div class="course-note">${esc(p.course[0].t)}<div class="src">${esc(p.course[0].ref)}</div></div>` : ""}
          <div><button class="pt" data-pt="${p.id}">Open ${esc(Atlas.code(p.id))} in the Atlas</button></div></div>`}` : ""}
        <div class="kata-nav"><button class="btn" id="q-next">${S.answered ? "Next question" : "Skip"}</button></div>`;
      /* Where the card sits below the body, as on a phone, the question shows above it too. */
      if (q.find) $("#find-ask").innerHTML = `<span>${q.prompt}</span>${S.answered ? `<span class="feedback ${q.fb.ok ? "ok" : "no"}">${esc(q.fb.t)}</span>` : ""}`;
      $("#quiz").querySelectorAll("[data-o]").forEach((b) => {
        b.addEventListener("click", () => answerOpt(Number(b.dataset.o)));
        const o = q.opts[Number(b.dataset.o)];
        if (S.answered || !(o.id || o.ch)) return;
        /* Function answers light up a candidate point; Channel answers trace a candidate channel. */
        const on = () => figs.forEach((f) => (o.id ? f.highlight([], [o.id]) : f.highlight([o.ch], [q.p.id])));
        b.addEventListener("mouseenter", on);
        b.addEventListener("focus", on);
        b.addEventListener("mouseleave", () => figs.forEach((f) => f.highlight([], [])));
      });
      const show = $("#q-show");
      if (show) show.addEventListener("click", () => { q.hidden = false; show.remove(); showMuscle(q); });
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
      const missed = [...new Set(S.round.missed)];
      const pct = S.deckSize ? Math.round((S.round.right / S.deckSize) * 100) : 0;
      $("#quiz").innerHTML = `
        ${scoreHTML()}
        <div class="eyebrow">Round complete</div>
        <div class="quiz-q">${S.round.right} of ${S.deckSize} right (${pct}%)</div>
        ${missed.length
          ? `<div class="d-section"><h4>Missed (${missed.length})</h4><div class="chips">${missed.map((id) => DECKS[deckKey()]
            ? `<span class="chip">${esc(deckById[deckKey()][id].miss)}</span>`
            : `<button class="chip" data-pt="${id}">${esc(Atlas.code(id))} ${esc(Atlas.POINTS[id].en)}</button>`).join("")}</div></div>`
          : `<div class="feedback ok">A clean round. Every question right.</div>`}
        <div class="kata-nav">
          ${missed.length ? `<button class="btn" id="q-missed">Practice the ${missed.length} missed</button>` : ""}
          <button class="btn ${missed.length ? "ghost" : ""}" id="q-round">Start a new round</button>
        </div>`;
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

    const setMode = (m) => {
      S.mode = m;
      $("#mode").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.m === m)));
      $("#mq-kind").hidden = m !== "muscles";
      $("#fq-kind").hidden = m !== "find";
      if (S.deckMode) newRound();
      next();
    };
    $("#mode").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setMode(b.dataset.m); });
    modeHook = setMode;
    /* Muscles and Find it each ask more than one kind of question. */
    for (const [row, key] of [["#mq-kind", "mkind"], ["#fq-kind", "fkind"]]) {
      $(row).addEventListener("click", (e) => {
        const b = e.target.closest("[data-k]");
        if (!b || b.dataset.k === S[key]) return;
        S[key] = b.dataset.k;
        $(row).querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        if (S.deckMode) newRound();
        next();
      });
    }
    document.addEventListener("scopechange", (e) => { S.course = e.detail; if (S.deckMode) newRound(); next(); });
    $("#study-deck").checked = S.deckMode;
    $("#study-deck").addEventListener("change", (e) => {
      S.deckMode = e.target.checked;
      Atlas.store.set("deck", S.deckMode);
      if (S.deckMode) newRound();
      next();
    });
    $("#study-reset").addEventListener("click", reset);
    document.addEventListener("keydown", (e) => {
      if (!$("#view-study").classList.contains("active") || e.target.matches("input")) return;
      if (e.key === "Enter" && S.answered && !S.done) next();
      if (S.q && S.q.opts && !S.answered && /^[1-4]$/.test(e.key)) answerOpt(Number(e.key) - 1);
    });
    if (S.deckMode) newRound();
    next();
  };
})();
