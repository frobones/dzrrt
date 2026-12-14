/*
 * Spaced review: the progress store, the review deck, the Test me mode on cards, and the
 * Daily review view.
 *
 * Every card tests only what its exam asks (a point's location, channel and course notes; a
 * muscle's origin, insertion and action; and so on). Rating a card moves it along a Leitner
 * schedule: remembered cards come back after 1, 3, 7, 16, then 35 days; a missed card starts
 * again tomorrow. Progress lives in this browser (Atlas.store); Atlas.progress is the only
 * code that reads or writes it, so another store could replace it without touching the views.
 */
window.Atlas = window.Atlas || {};
Atlas.views = Atlas.views || {};

(function () {
  const esc = (s) => Atlas.esc(s);
  const INTERVALS = [1, 3, 7, 16, 35];
  const NEW_PER_DAY = 15;
  /* A card counts as known once it has been remembered twice in a row. */
  const KNOWN_BOX = 2;
  const EXAMS = ["Asian Medicine", "Anatomy", "Kata and arts", "Standards and History"];

  /* ---------- Dates, as local calendar days ---------- */
  const dayOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const addDays = (day, n) => { const [y, m, d] = day.split("-").map(Number); return dayOf(new Date(y, m - 1, d + n)); };
  const today = () => dayOf(new Date());

  /* ---------- Progress ---------- */
  /**
   * The next state of a card after a rating, as a pure function of the old one.
   * rec: { box (0 = new), due (day), right, wrong } or undefined for a new card.
   */
  function schedule(rec, good, day) {
    const r = rec || { box: 0, right: 0, wrong: 0 };
    const box = good ? Math.min(r.box + 1, INTERVALS.length) : 1;
    const due = addDays(day, good ? INTERVALS[box - 1] : 1);
    return { box, due, right: r.right + (good ? 1 : 0), wrong: r.wrong + (good ? 0 : 1), last: day };
  }

  const KEY = "progress";
  /* checks: study guide ticks from before topics were measured by their cards; kept so older saved copies still open. */
  const EMPTY = () => ({ v: 1, cards: {}, days: {}, checks: {}, exams: {} });
  const load = () => ({ checks: {}, exams: {}, ...Atlas.store.get(KEY, EMPTY()) });
  const save = (p) => { Atlas.store.set(KEY, p); document.dispatchEvent(new CustomEvent("progresschange")); };

  Atlas.progress = {
    schedule,
    INTERVALS,
    get: (key) => load().cards[key],
    /** Rate a card; returns the days until it comes back. */
    rate(key, good) {
      const p = load(), day = today(), was = p.cards[key];
      p.cards[key] = schedule(was, good, day);
      const d = p.days[day] || { reviewed: 0, added: 0 };
      d.reviewed += 1;
      if (!was) d.added += 1;
      p.days[day] = d;
      save(p);
      return good ? INTERVALS[p.cards[key].box - 1] : 1;
    },
    /** Cards rated on each day, for the week strip on Today. */
    reviewedOn: (day) => (load().days[day] || {}).reviewed || 0,
    addedOn: (day) => (load().days[day] || {}).added || 0,
    known: (key) => ((load().cards[key] || {}).box || 0) >= KNOWN_BOX,
    /** The latest practice exam result for a written exam (exam.js): { pct, day }, or undefined. */
    exam: (id) => load().exams[id],
    recordExam(id, pct) {
      const p = load();
      p.exams[id] = { pct, day: today() };
      save(p);
    },
    started: () => Object.keys(load().cards).length > 0,
    export: () => JSON.stringify({ app: "chuden-point-atlas", ...load() }, null, 1),
    /** Replace progress with a saved copy; throws on a file that isn't one. */
    import(text) {
      const p = JSON.parse(text);
      const obj = (x) => Boolean(x) && typeof x === "object" && !Array.isArray(x);
      if (!obj(p) || p.app !== "chuden-point-atlas" || p.v !== 1 || !obj(p.cards) || !obj(p.days) || (p.checks !== undefined && !obj(p.checks)) || (p.exams !== undefined && !obj(p.exams))) {
        throw new Error("This file is not a saved copy of your Atlas progress.");
      }
      const isDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d);
      const valid = Object.values(p.cards).every((r) => Number.isInteger(r.box) && isDay(r.due))
        && Object.values(p.exams || {}).every((r) => obj(r) && Number.isInteger(r.pct) && r.pct >= 0 && r.pct <= 100 && isDay(r.day));
      if (!valid) throw new Error("This saved copy is damaged, so nothing was changed.");
      save({ v: 1, cards: p.cards, days: p.days, checks: p.checks || {}, exams: p.exams || {} });
    },
    reset: () => save(EMPTY()),
    today,
    addDays,
  };

  /* ---------- The deck ---------- */
  const facts = (list) => list.filter(([, v]) => v);
  const plainMeta = (c) => {
    const ch = Atlas.CHANNELS[c], el = ch.el ? Atlas.ELEMENTS[ch.el] : null;
    return `${ch.name} (${ch.limb} ${ch.div})${el ? `, a ${el.name} channel` : ""}`;
  };

  /**
   * Every exam card, built from the site's data. Each: { key, exam, kind, title, sub, facts,
   * context, ref, open }, and for the practice exams, optionally: wrong (written wrong answers
   * by fact label), near (cards with the same near lend each other wrong options first; the
   * default is the same sub) and notAsked (fact labels the title gives away, never asked).
   */
  function buildDeck() {
    const deck = [];
    /*
     * New cards join in deck order, most examined first: Long Life points, then points the kata
     * names, then other course points; muscles in the order of the exam chart. Sorting is stable,
     * so each band of points keeps the data order.
     */
    const ptRank = (p) => (p.cats.includes("longlife") ? 0 : p.cats.includes("kata") ? 1 : 2);
    const mRank = (m) => Atlas.EXAM_MUSCLE_ORDER.indexOf(m.id);
    Object.values(Atlas.POINTS).filter((p) => Atlas.isCourse(p)).sort((a, b) => ptRank(a) - ptRank(b)).forEach((p) => deck.push({
      key: "p:" + p.id, exam: "Asian Medicine", kind: "Point", title: Atlas.code(p.id), sub: `${p.py} · ${p.en}`,
      facts: facts([["Where", p.loc], ["Channel", p.ch ? plainMeta(p.ch) : "An extra point, on none of the 14 channels"],
        ["In the course", (p.course || []).map((c) => `${c.t} (${c.ref})`).join(" ")], ["Caution", p.caut]]),
      near: p.ch, notAsked: ["Channel"],
      context: Atlas.kataSteps(p.id).length ? `Pressed at kata step ${Atlas.kataSteps(p.id).map((s) => s.n).join(", ")}.` : "",
      open: "#p-" + p.id,
    }));
    Atlas.MUSCLES.filter((m) => m.exam && (m.o || m.i || m.a)).sort((a, b) => mRank(a) - mRank(b)).forEach((m) => deck.push({
      key: "m:" + m.id, exam: "Anatomy", kind: "Muscle", title: m.n, sub: m.group || m.region,
      facts: facts([["Origin", m.o], ["Insertion", m.i], ["Action", m.a]]), near: m.region, ref: `Netter plate ${m.plate}`, open: "#m-" + m.id,
    }));
    const P = Atlas.PHASES, name = (k) => k[0].toUpperCase() + k.slice(1);
    P.order.forEach((k, i) => {
      const o = P.organs[k], ch = (c) => Atlas.CHANNELS[c].name;
      deck.push({
        key: "ph:" + k, exam: "Asian Medicine", kind: "Five Phases", title: name(k), sub: "One of the Five Phases",
        facts: [["Zang and Fu", `${ch(o.yin)} and ${ch(o.yang)}${o.yin2 ? `, with ${ch(o.yin2)} and ${ch(o.yang2)}` : ""}`],
          ["Emotion", `${P.emotions[k].e}. ${P.emotions[k].effect}`],
          ["Gives birth to (Sheng)", name(P.order[(i + 1) % 5])], ["Controls (Ko)", name(P.order[(i + 2) % 5])]],
        ref: P.ref, open: "#ph-" + k,
      });
    });
    Atlas.KATA.filter((s) => typeof s.n === "number" && s.pts.some((id) => Atlas.POINTS[id] && Atlas.isCourse(Atlas.POINTS[id]))).forEach((s) => {
      const before = Atlas.KATA[Atlas.KATA.indexOf(s) - 1];
      const pts = s.pts.filter((id) => Atlas.POINTS[id] && Atlas.isCourse(Atlas.POINTS[id]));
      const ll = pts.filter((id) => Atlas.POINTS[id].cats.includes("longlife"));
      deck.push({
        key: "k:" + s.n, exam: "Kata and arts", kind: "Kata step", title: `Step ${s.n}`, sub: s.t,
        facts: facts([["Points pressed", pts.map((id) => `${Atlas.code(id)} ${Atlas.POINTS[id].en}`).join(", ")],
          ["Why it matters", ll.length ? `${ll.map(Atlas.code).join(", ")} ${ll.length > 1 ? "are Long Life points" : "is a Long Life point"}, never pressed for a pregnant client (Handbook 2.7, 2.33).` : ""]]),
        context: before ? `Comes after step ${before.n}, ${before.t.toLowerCase()}.` : "", ref: "Handbook " + s.ref, open: "#kata-" + Atlas.KATA.indexOf(s),
      });
    });
    Atlas.ARTS.forEach((a) => deck.push({
      key: "art:" + a.n, exam: "Kata and arts", kind: "Seifukujitsu art", title: `Art #${a.n} · ${a.jp}`, sub: a.words || "",
      facts: [["Condition", a.en], ["Where you work", a.areas.join("; ")]], ref: "Handbook " + a.ref, open: "#art-" + a.n,
    }));
    Atlas.DZRSI.questions.forEach((q) => deck.push({
      key: "dz:" + q.id, exam: "Standards and History", kind: q.part === "history" ? "History" : "Standards of Practice", title: q.q, sub: "",
      facts: [["Answer", q.a]], wrong: { Answer: q.x }, ref: "Handbook " + q.ref, open: "#dz-" + q.sec,
    }));
    Atlas.readingSections().forEach(({ s, R: page }) => s.cards.forEach((c) => deck.push({
      key: `${page.pre}:${c.id}`, exam: page.exam, kind: page.kind, title: c.q, sub: s.t,
      facts: [["Answer", c.a]], wrong: { Answer: c.x }, ref: Atlas.readingRef(s.ref), open: `#${page.pre}-${s.id}`, gen: c.gen && (page.general || "General anatomy"),
    })));
    Object.entries(Atlas.CHANNELS).forEach(([code, ch]) => deck.push({
      key: "ch:" + code, exam: "Asian Medicine", kind: "Channel", title: `${ch.name} channel (${Atlas.code(code)})`,
      sub: [ch.yy && name(ch.yy), ch.limb, ch.div].filter(Boolean).join(" · "),
      facts: facts([["Where it runs", ch.surface],
        ["Its sinew channel", ch.sinewStart ? `From the ${ch.sinewStart.toLowerCase()} to the ${ch.sinewEnd.toLowerCase()}` : ""],
        ["Phase and partner", ch.el ? `${name(ch.el)}, paired with ${Atlas.CHANNELS[ch.pair].name}` : ""]]),
      context: [ch.organ, ch.time ? `Peak hours ${ch.time[0]}-${ch.time[1]}.` : ""].filter(Boolean).join(" "),
      ref: ch.ref, open: "#ch-" + code,
    }));
    const ptList = (ids) => ids.map((id) => (Atlas.POINTS[id] ? `${Atlas.code(id)} ${Atlas.POINTS[id].en}` : id)).join(", ");
    P.order.forEach((k) => {
      const e = P.emotions[k];
      deck.push({
        key: "tx:emo-" + k, exam: "Asian Medicine", kind: "Treatment", title: `How would you treat ${e.e.toLowerCase()} with DZRRT?`,
        sub: `${name(k)} · an internal cause`, facts: [["Approach", e.tx], ["Zone to work", e.zone], ["Points", ptList(e.pts)]],
        context: e.effect, ref: "Pathogens and Emotions handout; Handbook 3.55", open: "#ph-" + k,
      });
    });
    Atlas.PAIN.forEach((t) => deck.push({
      key: "tx:pain-" + t.k.toLowerCase(), exam: "Asian Medicine", kind: "Treatment", title: `${t.k} pain`, sub: "One of the six pain types",
      facts: facts([["How it feels", t.feel], ["Worse with", t.worse], ["Approach", t.tx]]),
      context: t.better ? `Better with ${t.better.toLowerCase()}.` : "", ref: "Types of Pain handout; Handbook 3.97", open: "#depth",
    }));
    Atlas.PATHOGENS.forEach((p) => deck.push({
      key: "tx:path-" + p.k, exam: "Asian Medicine", kind: "Treatment", title: `How would you treat ${p.n} with DZRRT?`,
      sub: "One of the six external pathogens",
      facts: [["Signs", p.signs], [p.gen ? "Approach (general TCM)" : "Approach", p.tx], ["Tools and points", p.extra]],
      ref: p.ref, open: "#am-external",
    }));
    /* The 4.54 study guide asks for the skull, spine and limbs, not the single bones of the hands and feet. */
    const BONE_GROUPS = [["head", "The skull"], ["spine", "The spine"], ["thorax", "The thorax"], ["shoulder", "The shoulder girdle"],
      ["arm", "The arm and forearm", ["arm", "forearm"]], ["pelvis", "The pelvis"], ["thigh", "The thigh and leg", ["thigh", "leg"]]];
    BONE_GROUPS.forEach(([id, t, regions = [id]]) => {
      const bones = Atlas.BONES.filter((b) => regions.includes(b.region));
      deck.push({
        key: "bn:" + id, exam: "Anatomy", kind: "Bones", title: t, sub: "Name the bones",
        facts: [["Bones", bones.map((b) => b.name).join(", ")]],
        ref: `Netter plates ${[...new Set(bones.map((b) => b.plate))].join(", ")}`, open: "#bone-" + encodeURIComponent(bones[0].name),
      });
    });
    const knee = Atlas.JOINTS.find((j) => j.name === "Knee (tibiofemoral) joint"), kneeOpen = "#joint-" + encodeURIComponent(knee.name);
    const kneeLig = (pick) => knee.ligaments.filter(pick).join(", ");
    [["bones", "The knee: bones and joint type", [["Bones", knee.bones.join(" and ") + ", with the patella in front"], ["Joint type", knee.type]]],
      ["cartilage", "The knee: cartilage", [["Menisci", kneeLig((l) => /meniscus/.test(l))], ["Which tears more often", "The medial meniscus, which is C-shaped and attached to the tibial collateral ligament"]]],
      ["ligaments", "The knee: ligaments and tendons", [["Collateral ligaments", kneeLig((l) => /collateral/.test(l))], ["Cruciate ligaments", kneeLig((l) => /cruciate/.test(l))],
        ["In front", "The quadriceps tendon to the patella, then the patellar ligament to the tibia"]]],
      ["injury", "The knee: common injuries", [["The ACL", "Weaker than the PCL; tears in hyperextension or twisting on a planted foot; tested by the anterior drawer sign"],
        ["The unhappy triad", "ACL, tibial collateral ligament and medial meniscus torn together"]]],
    ].forEach(([id, t, f]) => deck.push({ key: "kn:" + id, exam: "Anatomy", kind: "Knee", title: t, sub: "Handbook 4.54 asks for the knee", facts: f, ref: "Netter plate 2-18", open: kneeOpen }));
    /* The other major limb joints Netter's assigned plates cover; the knee has its own cards above. */
    [["shoulder", "Glenohumeral (shoulder) joint"], ["elbow", "Humero-ulnar joint (elbow)"], ["forearm", "Proximal radio-ulnar joint"],
      ["wrist", "Radiocarpal (wrist) joint"], ["hip", "Hip joint"], ["ankle", "Talocrural (ankle) joint"]].forEach(([id, n]) => {
      const j = Atlas.JOINTS.find((x) => x.name === n);
      /* The 2-11 and 2-16 tables leave out rotation, which plate 1-9 gives every ball-and-socket joint. */
      const moves = /ball-and-socket/.test(j.type) ? [...j.movements, "medial and lateral rotation"] : j.movements;
      deck.push({
        key: "jt:" + id, exam: "Anatomy", kind: "Joint", title: j.name, sub: "What kind of joint, and how it moves",
        facts: [["Kind", j.type], ["Movements", moves.join(", ")]], context: j.notes.split(". ")[0] + ".",
        ref: "Netter plates " + j.plate + ", 1-9", open: "#joint-" + encodeURIComponent(j.name),
      });
    });
    Atlas.MUSCLE_REGIONS.forEach((r) => (Atlas.REGION_CHECKS[r.id] || []).forEach((q) => deck.push({
      key: `rq:${r.id}-${q.id}`, exam: "Anatomy", kind: "Region question", title: q.q, sub: r.n,
      facts: [["Answer", q.a]], wrong: { Answer: q.x }, ref: Atlas.regionCheckRef(q), open: "#r-" + r.id,
    })));
    Atlas.LENSES.complaints.forEach((x) => deck.push({
      key: "cx:" + x.id, exam: "Anatomy", kind: "Complaint", title: x.name, sub: "A common complaint, through both lenses",
      facts: [["The Western view", x.west], ["The Chinese medicine view", x.east]],
      context: `Worked out as a client case: ${Atlas.CASES.find((k) => k.id === x.case).n}.`, ref: `${x.westRef}; ${x.eastRef}`, open: "#cx-" + x.id,
    }));
    const mName = (id) => Atlas.MUSCLES.find((m) => m.id === id).n;
    Atlas.MUSCLE_REGIONS.forEach((r) => r.moves.forEach((mv) => deck.push({
      key: `mv:${r.id}:${mv.id}`, exam: "Anatomy", kind: "Movement", title: mv.n, sub: `${mv.term.split(":")[0]} · ${r.n}`,
      facts: facts([["Main movers", mv.prime.map(mName).join(", ")]]), near: r.id,
      context: mv.help.length ? `Helped by ${mv.help.map(mName).join(", ")}.` : "",
      ref: `Netter plates ${r.plates.join(", ")}`, open: `#r-${r.id}~${mv.id}`,
    })));
    const T = Atlas.TERMS, listed = "Handbook 4.5-4.7 lists the term; the definition is general anatomy";
    T.directions.forEach((d) => deck.push({
      key: "tm:dir-" + d.id, exam: "Anatomy", kind: "Body term", title: `${d.a} and ${d.b}`, sub: "Directions",
      facts: [[d.a, d.da + (d.aAlt ? ` Also called ${d.aAlt}.` : "")], [d.b, d.db + (d.bAlt ? ` Also called ${d.bAlt}.` : "")]], context: d.ex, ref: listed, open: "#tm-dir-" + d.id,
    }));
    T.planes.forEach((p) => deck.push({
      key: "tm:plane-" + p.id, exam: "Anatomy", kind: "Body term", title: p.t, sub: "Planes",
      facts: [["How it divides the body", p.d]], context: p.ex, ref: listed, open: "#tm-plane-" + p.id,
    }));
    T.moves.filter((m) => m.b && m.ref.startsWith("Handbook")).forEach((m) => deck.push({
      key: "tm:move-" + m.id, exam: "Anatomy", kind: "Body term", title: `${m.a.t} and ${m.b.t}`, sub: "Movements",
      facts: [[m.a.t, m.a.d], [m.b.t, m.b.d]], ref: m.ref, open: "#tm-move-" + m.id,
    }));
    /* Movement pairs the handbook doesn't define; each names a chart muscle that makes it. */
    T.moves.filter((m) => !m.ref.startsWith("Handbook")).forEach((m) => deck.push({
      key: "tm:move-" + m.id, exam: "Anatomy", kind: "Body term", title: m.n || (m.b ? `${m.a.t} and ${m.b.t}` : m.a.t), sub: "Movements",
      facts: facts([[m.a.t, m.a.d], m.b ? [m.b.t, m.b.d] : ["", ""], ["Who does it", m.mus]]), gen: true,
      ref: "General anatomy; the muscles are from the Chuden muscle chart, Handbook 4.55-4.61", open: "#tm-move-" + m.id,
    }));
    T.glossary.filter((g) => g.cat === "soft").forEach((g) => deck.push({
      key: "tm:g-" + g.t.toLowerCase(), exam: "Anatomy", kind: "Body term", title: g.t, sub: "Soft tissue",
      facts: [["Meaning", g.d]], ref: g.src, open: "#tm-g-" + encodeURIComponent(g.t.toLowerCase()),
    }));
    /* The glossary describes some landmarks in pairs (ASIS, the epicondyles); a landmark of its own carries a note instead. */
    const PAIR = { asis: "ASIS", psis: "PSIS", med_epi: "Medial and lateral epicondyles", lat_epi: "Medial and lateral epicondyles",
      med_mall: "Medial and lateral malleoli", lat_mall: "Medial and lateral malleoli" };
    Object.entries(Atlas.LANDMARKS).filter(([, l]) => l.palp).forEach(([id, l]) => {
      const g = T.glossary.find((x) => x.t === (PAIR[id] || l.n));
      deck.push({
        key: "lm:" + id, exam: "Anatomy", kind: "Landmark", title: l.n, sub: "A landmark you palpate",
        facts: [["Bone", l.b], ["Where you feel it", l.note || (g && g.d)]], ref: "Handbook 4.64", open: "#lm-" + id,
        /* "Ulnar styloid", "iliac spine": a name that starts to spell its bone gives the bone away. */
        notAsked: l.n.toLowerCase().includes(l.b.toLowerCase().slice(0, 3)) ? ["Bone"] : [],
      });
    });
    /* Fact cards' written wrong answers (data/exam-wrong.js) join any the card already has. */
    deck.forEach((c) => { if (Atlas.EXAM_WRONG[c.key]) c.wrong = { ...c.wrong, ...Atlas.EXAM_WRONG[c.key] }; });
    /*
     * New cards join each exam in this order (the sort is stable): first the Long Life points; then
     * the reading pages, the Five Phases, body terms, landmarks and bones; then the other points,
     * the Chuden Ichi additions, organs, channels, muscles and the knee; last the movements, treatments and complaints, which build on
     * the rest.
     */
    const band = (c) => {
      if (["Foundations", "Five Phases", "Body term", "Landmark", "Bones", "Kata in theory"].includes(c.kind)) return 1;
      if (c.kind === "Point") return Atlas.POINTS[c.key.slice(2)].cats.includes("longlife") ? 0 : 2;
      if (["Chuden Ichi", "Organs and systems", "Muscle", "Channel", "Knee", "Joint"].includes(c.kind)) return 2;
      if (["Movement", "Region question", "Treatment", "Complaint"].includes(c.kind)) return 3;
      return 0;
    };
    return deck.sort((a, b) => band(a) - band(b));
  }
  let deckCache = null;
  Atlas.deck = () => deckCache || (deckCache = buildDeck());
  /** Whether a card key is a review card, so a page can offer Test me on it. */
  Atlas.inDeck = (key) => Atlas.deck().some((c) => c.key === key);
  /** A deck card's facts as a Test me card, for a page that shows the card the way the review does. */
  Atlas.deckTestCard = (key) => {
    const c = Atlas.deck().find((x) => x.key === key);
    return Atlas.testCard(key, Atlas.glance(c.facts.map(([l, v]) => [l, esc(v), "", v.length > 40])));
  };

  /** Cards to review today: every due card, then new ones up to the day's allowance, mixed across exams. */
  Atlas.dueToday = function () {
    const day = today(), deck = Atlas.deck();
    const due = deck.filter((c) => { const r = Atlas.progress.get(c.key); return r && r.due <= day; });
    const room = Math.max(0, NEW_PER_DAY - Atlas.progress.addedOn(day));
    const fresh = interleave(deck.filter((c) => !Atlas.progress.get(c.key))).slice(0, room);
    return { due, fresh };
  };
  /* Take from each exam in turn, so one sitting switches topics instead of drilling one. */
  function interleave(cards) {
    const by = EXAMS.map((e) => cards.filter((c) => c.exam === e));
    const out = [];
    for (let i = 0; by.some((l) => l.length > i); i += 1) by.forEach((l) => { if (l[i]) out.push(l[i]); });
    return out;
  }
  Atlas.examProgress = () => EXAMS.map((e) => {
    const cards = Atlas.deck().filter((c) => c.exam === e);
    return { exam: e, total: cards.length, known: cards.filter((c) => Atlas.progress.known(c.key)).length };
  });

  /* ---------- Test me mode on cards ---------- */
  /*
   * A card marks what it tests with .ans inside a [data-card] block. The header switch turns
   * Test me on for every card; each card's own button flips just that card.
   */
  const testing = () => Atlas.store.get("testme", false);
  const cardTesting = (card) => card.classList.contains("tm-on") || (testing() && !card.classList.contains("tm-off"));

  /**
   * Wrap a card's tested facts. key names the card in progress, such as "p:LI4". hidden starts
   * this card in Test me whatever the header switch says, for self-check questions.
   */
  Atlas.testCard = (key, inner, hidden = false) => `<div class="tm${hidden ? " tm-on" : ""}" data-card="${esc(key)}">
    <div class="tm-bar"><span class="tm-hint muted">Say each answer, then tap its bar.</span><button class="chip tm-toggle" type="button">Test me</button></div>
    ${inner}
    <div class="tm-rate" hidden><span>How did you do?</span><button class="btn ghost" type="button" data-rate="again">Missed some</button><button class="btn" type="button" data-rate="good">Got them all</button></div>
    <p class="tm-msg muted" hidden></p></div>`;
  /** One tested fact: hidden behind a bar while the card is in Test me mode. */
  Atlas.ans = (html, label) => `<span class="ans" tabindex="-1" aria-label="${esc(label || "Answer")}">${html}</span>`;

  function sync(card) {
    const on = cardTesting(card);
    card.classList.toggle("tm-testing", on);
    card.querySelector(".tm-toggle").textContent = on ? "Show all" : "Test me";
    card.querySelectorAll(".ans").forEach((a) => {
      const hidden = on && !a.classList.contains("shown");
      a.setAttribute("role", hidden ? "button" : "presentation");
      a.tabIndex = hidden ? 0 : -1;
    });
    const all = [...card.querySelectorAll(".ans")].every((a) => a.classList.contains("shown"));
    card.querySelector(".tm-rate").hidden = !(on && all);
  }
  Atlas.syncTestCards = (root = document) => root.querySelectorAll("[data-card]").forEach(sync);
  new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => {
    if (n.nodeType !== 1) return;
    if (n.matches("[data-card]")) sync(n);
    n.querySelectorAll && n.querySelectorAll("[data-card]").forEach(sync);
  }))).observe(document.documentElement, { childList: true, subtree: true });

  function reveal(a) {
    const card = a.closest("[data-card]");
    if (!card || !cardTesting(card)) return;
    a.classList.add("shown");
    sync(card);
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest(".tm-toggle");
    if (t) {
      const card = t.closest("[data-card]"), on = cardTesting(card);
      card.classList.toggle("tm-on", !on && !testing());
      card.classList.toggle("tm-off", on && testing());
      card.querySelectorAll(".ans").forEach((a) => a.classList.remove("shown"));
      card.querySelector(".tm-msg").hidden = true;
      sync(card);
      return;
    }
    const a = e.target.closest(".ans");
    if (a) { reveal(a); return; }
    const r = e.target.closest(".tm-rate [data-rate]");
    if (r) {
      const card = r.closest("[data-card]"), days = Atlas.progress.rate(card.dataset.card, r.dataset.rate === "good");
      card.classList.remove("tm-on");
      if (testing()) card.classList.add("tm-off");
      sync(card);
      const msg = card.querySelector(".tm-msg");
      msg.textContent = `Saved. This card comes back ${days === 1 ? "tomorrow" : `in ${days} days`}.`;
      msg.hidden = false;
    }
  });
  document.addEventListener("keydown", (e) => {
    const a = e.target.closest && e.target.closest(".ans");
    if (a && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); reveal(a); }
  });

  function initSwitch() {
    const b = document.querySelector("#testme");
    const show = () => { b.setAttribute("aria-pressed", String(testing())); b.textContent = testing() ? "Test me: on" : "Test me: off"; };
    show();
    b.addEventListener("click", () => {
      Atlas.store.set("testme", !testing());
      document.querySelectorAll("[data-card]").forEach((c) => { c.classList.remove("tm-on", "tm-off"); c.querySelectorAll(".ans").forEach((a) => a.classList.remove("shown")); });
      show();
      Atlas.syncTestCards();
    });
  }
  window.addEventListener("DOMContentLoaded", initSwitch);

  /* ---------- The Daily review view ---------- */
  const R = { queue: [], i: 0, shown: false, missed: [], done: 0 };

  function startSession() {
    const { due, fresh } = Atlas.dueToday();
    R.queue = interleave([...due, ...fresh]);
    R.i = 0; R.shown = false; R.missed = []; R.done = 0;
  }

  function cardHtml(c) {
    return `<div class="rv-card panel">
      <div class="chips"><span class="chip static">${esc(c.exam)}</span><span class="chip static">${esc(c.kind)}</span>${c.gen ? Atlas.badge("general", c.gen === true ? "General anatomy" : c.gen, "Not from the course material") : ""}${Atlas.progress.get(c.key) ? "" : '<span class="chip static">New</span>'}</div>
      <h2 class="rv-title">${esc(c.title)}</h2>${c.sub ? `<p class="muted rv-sub">${esc(c.sub)}</p>` : ""}
      <dl class="rv-facts">${c.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${R.shown ? esc(v) : '<span class="rv-blank" aria-label="Hidden until you show the answer"></span>'}</dd></div>`).join("")}</dl>
      ${R.shown && (c.context || c.ref) ? `<p class="context-line">${esc(c.context || "")} ${c.ref ? `<span class="src">${esc(c.ref)}</span>` : ""} <a href="${c.open}">Open its page</a></p>` : ""}
      <div class="rv-actions">${R.shown
        ? `<button class="btn ghost rv-again" type="button" data-rv="again">Again · tomorrow</button><button class="btn rv-good" type="button" data-rv="good">Got it · ${nextLabel(c)}</button>`
        : `<button class="btn" type="button" data-rv="show">Show answer</button>`}</div>
    </div>`;
  }
  function nextLabel(c) {
    const r = Atlas.progress.get(c.key), box = Math.min(((r && r.box) || 0) + 1, INTERVALS.length), d = INTERVALS[box - 1];
    return d === 1 ? "tomorrow" : `in ${d} days`;
  }

  function progressPanel() {
    const ex = Atlas.examProgress(), cards = ex.reduce((n, e) => n + e.known, 0);
    return `<details class="panel fold rv-progress" data-fold="rv-progress"><summary>Your progress <span class="fold-sum">${cards} cards known</span></summary>
      <div class="fold-body">
        <p class="muted">Your progress is saved in this browser only; nothing is sent anywhere. To use it on another device, save a copy and open it there. Clearing this site's data in your browser erases it, so save a copy now and then.</p>
        <div class="chips"><button class="btn" type="button" id="rv-export">Save a copy</button>
          <label class="btn ghost rv-import">Open a saved copy<input type="file" id="rv-import" accept="application/json,.json" hidden></label>
          <button class="btn ghost rv-reset" type="button" id="rv-reset">Reset progress</button></div>
        <p class="rv-io-msg" id="rv-io-msg" role="status"></p>
      </div></details>`;
  }

  function render() {
    const root = document.querySelector("#view-review");
    const total = R.queue.length, c = R.queue[R.i];
    const bar = total ? Math.round((R.i / total) * 100) : 100;
    let body;
    if (!total) {
      body = `<div class="panel rv-card"><h2 class="rv-title">Nothing due right now</h2>
        <p>You've reviewed everything that's due, and today's new cards are done. Come back tomorrow; short daily sessions are what make it stick.</p>
        <p><a href="#study">Try a quiz</a> or <a href="#today">go back to Today</a>.</p></div>`;
    } else if (!c) {
      const right = R.done - R.missed.length, next = Atlas.dueToday();
      body = `<div class="panel rv-card"><h2 class="rv-title">Done for today</h2>
        <p class="rv-score">${right} of ${R.done} remembered.</p>
        <p class="muted">${R.missed.length ? `${R.missed.length} missed card${R.missed.length > 1 ? "s come" : " comes"} back tomorrow.` : "Nothing missed."}${next.due.length + next.fresh.length ? ` ${next.due.length + next.fresh.length} more are ready if you want to keep going.` : ""}</p>
        <div class="rv-actions"><a class="btn" href="#today">Back to Today</a>${next.due.length + next.fresh.length ? '<button class="btn ghost" type="button" data-rv="again-session">Keep going</button>' : ""}</div></div>`;
    } else body = cardHtml(c);
    root.innerHTML = `<div class="review">
      <div class="rv-head"><h2>Daily review</h2><span class="muted">${total && c ? `Card ${R.i + 1} of ${total}` : ""}</span></div>
      <div class="rv-track" aria-hidden="true"><span style="width:${bar}%"></span></div>
      ${body}
      <p class="muted rv-why">Say the answer before you show it. Cards mix exams on purpose: switching topics feels harder, and is remembered longer. Missed cards come back tomorrow; remembered ones wait 1, 3, 7, 16, then 35 days.</p>
      ${progressPanel()}
    </div>`;
  }

  function onClick(e) {
    const b = e.target.closest("[data-rv]");
    if (b) {
      const c = R.queue[R.i];
      if (b.dataset.rv === "show") R.shown = true;
      else if (b.dataset.rv === "again-session") startSession();
      else {
        const good = b.dataset.rv === "good";
        Atlas.progress.rate(c.key, good);
        if (!good) R.missed.push(c.key);
        R.done += 1; R.i += 1; R.shown = false;
      }
      render();
      const first = document.querySelector("#view-review [data-rv]");
      if (first) first.focus();
      return;
    }
    if (e.target.closest("#rv-export")) {
      const url = URL.createObjectURL(new Blob([Atlas.progress.export()], { type: "application/json" }));
      const a = Object.assign(document.createElement("a"), { href: url, download: `atlas-progress-${today()}.json` });
      a.click();
      URL.revokeObjectURL(url);
      document.querySelector("#rv-io-msg").textContent = "Saved a copy to your downloads.";
      return;
    }
    if (e.target.closest("#rv-reset") && window.confirm("Forget all your review progress on this device? This can't be undone unless you saved a copy.")) {
      Atlas.progress.reset();
      startSession();
      render();
    }
  }
  function onImport(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    file.text().then((text) => {
      Atlas.progress.import(text);
      startSession();
      render();
      document.querySelector("#rv-io-msg").textContent = "Opened your saved copy.";
    }).catch((err) => {
      document.querySelector("#rv-io-msg").textContent = err instanceof SyntaxError ? "That file is not a saved copy of your progress." : err.message;
    });
  }

  Atlas.views.review = function () {
    const root = document.querySelector("#view-review");
    root.addEventListener("click", onClick);
    root.addEventListener("change", (e) => { if (e.target.id === "rv-import") onImport(e); });
  };
  /* Each visit starts a fresh session from what is due now. */
  Atlas.reviewRefresh = () => { startSession(); render(); };
})();
