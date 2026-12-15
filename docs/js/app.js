/*
 * App shell: routing between views, the Atlas view (filters + two figures), and
 * the point detail panel with its connection web. The other views live in views.js.
 */
window.Atlas = window.Atlas || {};

(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  Atlas.$ = $;
  Atlas.esc = esc;

  const store = {
    get(k, d) { try { const v = localStorage.getItem("atlas:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("atlas:" + k, JSON.stringify(v)); } catch (e) { /* storage unavailable: setting is not remembered */ } },
  };
  Atlas.store = store;

  /* ---------- Badges ---------- */
  /*
   * Three looks, one meaning each: "exam" (on a written exam), "course" (from the course
   * material; its source is in tip or beside it) and "general" (general TCM or anatomy, or an
   * approximation). .exam-tag and .tag-outside are the exam and general looks too.
   */
  /**
   * One row of a layer panel, in the Atlas and Anatomy figures: an optional color swatch and code,
   * a name, an optional count, and an on/off switch. attrs go on the switch's checkbox.
   */
  Atlas.switchRow = ({ name, swatch, code, count, on, attrs = "", tip }) => `<label class="sw-row"${tip ? ` title="${esc(tip)}"` : ""}>${
    swatch ? `<span class="sw-swatch" style="background:${swatch}"></span>` : ""}${code ? `<span class="sw-code">${esc(code)}</span>` : ""}<span class="sw-name">${esc(name)}</span>${
    count != null ? `<span class="sw-count">${count}</span>` : ""}<input class="sw" type="checkbox" role="switch"${on ? " checked" : ""} ${attrs}></label>`;
  Atlas.badge = (kind, text, tip) => `<span class="badge badge-${kind}"${tip ? ` title="${esc(tip)}"` : ""}>${esc(text)}</span>`;

  /* ---------- Folding card sections ---------- */
  /*
   * A card shows its essentials and folds the rest. Each fold remembers whether you left it
   * open, by key, so a section you always read stays open on every card of that kind.
   */
  Atlas.fold = (key, title, body) => `<details class="fold" data-fold="${key}"${store.get("fold:" + key, false) ? " open" : ""}>
    <summary>${title}</summary><div class="fold-body">${body}</div></details>`;
  document.addEventListener("toggle", (e) => {
    const d = e.target;
    if (d instanceof HTMLDetailsElement && d.dataset.fold) store.set("fold:" + d.dataset.fold, d.open);
  }, true);

  /* ---------- At a glance ---------- */
  /**
   * A card's facts as aligned rows, beside one picture of its subject when it has one.
   * rows: [label html, value html, note html?, lead?]. A lead row is the card's key fact, set larger.
   */
  Atlas.glance = (rows, pic = "") => `<div class="glance"><div class="glance-in${pic ? "" : " no-pic"}"><dl class="facts">${rows.map(([label, value, note, lead]) =>
    `<div${lead ? ' class="lead"' : ""}><dt>${label}</dt><dd>${value}${note ? `<span class="fact-n">${note}</span>` : ""}</dd></div>`).join("")}</dl>${pic ? `<div class="glance-pic">${pic}</div>` : ""}</div></div>`;
  /**
   * Sources as numbered notes: cite(ref) gives the mark to put after a sentence, list() the
   * notes for the foot of the card. A ref cited twice keeps its first number.
   */
  /**
   * Labeled rows of links: each [label, chipsHtml] gets its own line, the label in a fixed
   * column so a label never ends one line with its chips on the next. Empty rows are left out.
   */
  Atlas.linkRows = (rows) => {
    const shown = rows.filter(([, html]) => html);
    return shown.length ? `<dl class="link-rows">${shown.map(([k, html]) => `<div><dt>${k}</dt><dd>${html}</dd></div>`).join("")}</dl>` : "";
  };
  /** One figure from Atlas.FIGURES (figures.js), framed. */
  Atlas.figure = (id) => `<figure class="am-fig">${Atlas.FIGURES[id]()}</figure>`;
  /** One list item as a tile: the words before its first colon are the heading, the rest the note. */
  function itemTile(item) {
    const k = item.indexOf(": ");
    if (k < 1 || k >= 48) return `<div class="tile"><span class="am-tile-p">${Atlas.linkText(item)}</span></div>`;
    return `<div class="tile"><span class="tile-v">${esc(item.slice(0, k))}</span><span class="tile-n">${Atlas.linkText(item.slice(k + 2))}</span></div>`;
  }
  /** One list item as a dated row: an item that starts "<year>: " shows the year beside the rest. */
  function itemDated(item) {
    const m = /^(\d{3,4}): (.*)$/.exec(item);
    return `<li><span class="tl-y">${m ? esc(m[1]) : ""}</span><span class="tl-dot"></span><span>${Atlas.linkText(m ? m[2] : item)}</span></li>`;
  }
  /** One item whose words before its first colon are a lead-in, shown bold. */
  function itemLead(item) {
    const k = item.indexOf(": ");
    return k > 0 && k < 48 ? `<b>${esc(item.slice(0, k))}.</b> ${Atlas.linkText(item.slice(k + 2))}` : Atlas.linkText(item);
  }
  /*
   * A group's items as tiles (show: "tiles"), dated rows ("timeline"), numbered steps ("steps"),
   * a highlighted rule ("rule"), a referral or caution ("refer"), table rows of cells under
   * g.cols ("table"; all-empty cols leave out the header row), or a list.
   */
  const groupBody = (g) => (g.show === "tiles"
    ? `<div class="tiles am-tiles${g.wide ? " am-wide" : ""}">${g.items.map(itemTile).join("")}</div>`
    : g.show === "timeline" ? `<ol class="timeline">${g.items.map(itemDated).join("")}</ol>`
    : g.show === "steps" ? `<ol class="steps">${g.items.map((i) => `<li>${Atlas.linkText(i)}</li>`).join("")}</ol>`
    : g.show === "rule" || g.show === "refer" ? `<div class="callout callout-${g.show}">${g.items.map((i) => `<p>${itemLead(i)}</p>`).join("")}</div>`
    : g.show === "table" ? `<div class="g-table-wrap"><table class="g-table">${g.cols.some(Boolean) ? `<thead><tr>${g.cols.map((c) => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead>` : ""}
        <tbody>${g.items.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${Atlas.linkText(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table></div>`
    : `<ul>${g.items.map((i) => `<li>${Atlas.linkText(i)}</li>`).join("")}</ul>`);
  /**
   * Content groups ({h, items, show, fold, fig, half, gen}) in order. A group with a figure shows
   * the figure and folds its words away, unless figWords shows them beside it (with no words, the
   * figure alone); fold: true groups
   * gather in folds at the end; neighbouring half: true groups share a row. key prefixes each
   * fold's remembered state; gen is the badge for groups marked as general knowledge, which
   * show only under Everything.
   */
  Atlas.groupsHtml = (all, key, gen = "") => {
    const groups = all.filter((g) => !g.gen || !Atlas.examOnly());
    const title = (g) => `${esc(g.h || "In words")}${g.gen ? " " + gen : ""}`;
    const fold = (g, t = title(g)) => Atlas.fold(`${key}-${all.indexOf(g)}`, t, groupBody(g));
    const head = (g) => (g.h ? `<h4 class="card-h">${title(g)}</h4>` : g.gen ? gen : "");
    const one = (g) => (!g.fig ? head(g) + groupBody(g)
      : !g.items.length ? head(g) + Atlas.figure(g.fig)
      : g.figWords ? `${head(g)}<div class="fig-beside">${Atlas.figure(g.fig)}<div>${groupBody(g)}</div></div>`
      : `${head(g)}${Atlas.figure(g.fig)}<div class="folds">${fold(g, "In words")}</div>`);
    const open = groups.filter((g) => !g.fold);
    const shown = open.map((g, i) => {
      if (!g.half) return one(g);
      if (open[i - 1] && open[i - 1].half) return "";
      const run = [];
      for (let j = i; open[j] && open[j].half; j++) run.push(`<div>${one(open[j])}</div>`);
      return `<div class="g-half">${run.join("")}</div>`;
    }).join("");
    const folded = groups.filter((g) => g.fold);
    return shown + (folded.length ? `<div class="folds">${folded.map((g) => fold(g)).join("")}</div>` : "");
  };
  Atlas.footnotes = () => {
    const refs = [];
    return {
      cite(ref) {
        if (!refs.includes(ref)) refs.push(ref);
        return `<sup class="fn" title="${esc(ref)}">${refs.indexOf(ref) + 1}</sup>`;
      },
      list: () => (refs.length ? `<p class="fn-list">${refs.map((r, i) => `<span>${i + 1} ${esc(r)}</span>`).join("")}</p>` : ""),
    };
  };

  /* ---------- Exam scope ---------- */
  /*
   * One site-wide choice, switched in the header (in the menus on a phone): Exam narrows each
   * page and the search to what the written exams cover, Everything shows it all. A change
   * fires "scopechange" on document. The review deck, guides and practice exams ignore it.
   */
  Atlas.examOnly = () => store.get("exam", true);
  Atlas.setExam = (on) => {
    if (on === Atlas.examOnly()) return;
    store.set("exam", on);
    document.querySelectorAll("[data-scope]").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.scope === "exam") === on)));
    document.querySelectorAll("[data-scope-note]").forEach((p) => { p.hidden = (p.dataset.scopeNote === "exam") !== on; });
    document.dispatchEvent(new CustomEvent("scopechange", { detail: on }));
  };
  const SCOPE_TIP = "Exam shows course material only. Everything adds general knowledge, labelled. Review, flash cards, study guides and practice exams always use course material.";
  const scopeSwitch = () => `<div class="seg" role="group" aria-label="Show exam material or everything" title="${esc(SCOPE_TIP)}">
    <button type="button" data-scope="exam" aria-pressed="${Atlas.examOnly()}">Exam</button><button type="button" data-scope="all" aria-pressed="${!Atlas.examOnly()}">Everything</button></div>`;
  /** A line saying what a page shows in each state of the header's Exam | Everything switch. */
  Atlas.scopeNote = (exam, all) => [["exam", "Exam", exam], ["all", "Everything", all]].map(([k, n, t]) =>
    `<p class="muted scope-note" data-scope-note="${k}"${(k === "exam") === Atlas.examOnly() ? "" : " hidden"}><b>${n}:</b> ${esc(t)}</p>`).join("");
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-scope]"); if (b) Atlas.setExam(b.dataset.scope === "exam"); });

  const code = (id) => (Atlas.POINTS[id] && Atlas.POINTS[id].code) || id;
  Atlas.code = code;
  const ptLink = (id) => (Atlas.POINTS[id] ? `<button class="pt" data-pt="${id}">${esc(code(id))}</button>` : `<span class="mono">${esc(id)}</span>`);
  Atlas.ptLink = ptLink;
  /** A channel's name as a link that shows it in the Atlas; chip: as a chip in its phase color. */
  Atlas.chLink = (c, { chip = false } = {}) => `<a href="#ch-${c}"${chip ? ` class="chip" style="color:${Atlas.elColor(c)}"><span class="dot"></span>` : ">"}${esc(Atlas.CHANNELS[c].name)}</a>`;
  /*
   * The names linkText links, lower case: every exam muscle and muscle group (but not
   * an acronym such as SITS, which would match the word "sits"), and each channel as "<name> channel". */
  const linkNames = () => {
    const names = new Map();
    for (const m of Atlas.MUSCLES) if (m.exam) names.set(m.n.toLowerCase(), "m-" + m.id);
    for (const g of Atlas.MUSCLE_GROUPS) for (const n of [g.n, ...(g.aka || [])]) if (n !== n.toUpperCase() && !names.has(n.toLowerCase())) names.set(n.toLowerCase(), "g-" + g.id);
    for (const [c, ch] of Object.entries(Atlas.CHANNELS)) names.set(`${ch.name.toLowerCase()} channel`, "ch-" + c);
    names.set("bladder channel", "ch-UB");
    return names;
  };
  let linkable = null;
  /**
   * Text as html with what it names linked to its page: point codes ("SI 11"), kata steps
   * ("steps 8 and 28"), exam muscles, muscle groups and channels. A name links once per text.
   * self is the hash of the thing the text is about, which it never links.
   */
  Atlas.linkText = (text, self = "") => {
    if (!linkable) {
      const names = linkNames(), words = [...names.keys()].sort((x, y) => y.length - x.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
      linkable = { names, re: new RegExp(`\\b(?:([A-Z]{2}) ?(\\d{1,2})|([Ss]teps? )(\\d+(?:(?:-|, and |, | and )\\d+)*)|(${words.map((w) => w.replace(/[a-z]/g, (l) => `[${l}${l.toUpperCase()}]`)).join("|")}))(?![\\w-])`, "g") };
    }
    const done = new Set([self]);
    const link = (hash, html) => { if (done.has(hash)) return html; done.add(hash); return `<a href="#${hash}">${html}</a>`; };
    return esc(text).replace(linkable.re, (all, ch, n, word, list, name) => {
      if (ch) return Atlas.POINTS[ch + n] ? link(`p-${ch}${n}`, all) : all;
      if (name) return link(linkable.names.get(name.toLowerCase()), all);
      return word + list.replace(/\d+/g, (num) => { const i = Atlas.KATA.findIndex((st) => String(st.n) === num); return i < 0 ? num : link(`kata-${i}`, num); });
    });
  };
  const chName = (c) => (Atlas.CHANNELS[c] ? Atlas.CHANNELS[c].name : "Extra");

  /* ---------- Theme ---------- */
  /*
   * Light or dark, as a switch (on is dark). Until you flip it the page follows your device
   * (prefers-color-scheme), and keeps following it if the device switches; flipping it saves
   * your choice.
   */
  const deviceDark = window.matchMedia("(prefers-color-scheme: dark)");
  /* The saved choice, if any; "system" was the old auto setting and means no choice. */
  const savedTheme = () => { const t = store.get("theme", null); return t === "light" || t === "dark" ? t : null; };
  const currentTheme = () => savedTheme() || (deviceDark.matches ? "dark" : "light");
  function applyTheme() {
    const t = currentTheme();
    if (savedTheme()) document.documentElement.setAttribute("data-theme", t);
    else document.documentElement.removeAttribute("data-theme");
    $("#theme").setAttribute("aria-checked", String(t === "dark"));
  }
  function initTheme() {
    applyTheme();
    deviceDark.addEventListener("change", applyTheme);
    $("#theme").addEventListener("click", () => {
      store.set("theme", currentTheme() === "dark" ? "light" : "dark");
      applyTheme();
    });
  }

  /* ---------- Navigation ---------- */
  /*
   * The five places in the header. Learn groups the study pages by the exam they serve, each
   * with its handbook study guide; Explore holds the tools for browsing. Home's exam cards
   * are built from the same list, so the two never disagree.
   */
  Atlas.NAV = [
    { id: "today", n: "Home", view: "today" },
    { id: "learn", n: "Learn", groups: [
      { n: "Asian Medicine", ref: "Handbook 3.4-3.7", items: [["foundations", "Foundations"], ["chuden", "Chuden Ichi additions"], ["phases", "Five Phases"], ["clock", "Body Clock"], ["depth", "Depth & Pain"], ["lenses", "Two Lenses"]] },
      { n: "Anatomy", ref: "Handbook 4.54", items: [["anatomy", "Muscles, bones and organs"], ["organs", "Organs and systems"], ["terms", "Body Terms"]] },
      { n: "Kata and arts", ref: "Handbook 2.2", items: [["kata", "Kata"], ["katatheory", "The kata in theory"], ["arts", "Seifukujitsu"]] },
      { n: "Standards and History", ref: "Handbook 5.4, 6.3", items: [["dzrsi", "Standards of Practice and History"]] },
    ] },
    { id: "practice", n: "Practice", groups: [
      { items: [["review", "Review", "An endless stream of cards, mixed across exams"], ["flash", "Flash cards", "Question on the front, answer on the back"], ["exam", "Practice exams", "A mock of each written exam, scored like the real one"], ["guides", "Study guides", "Each exam's topics with their cards to learn and test"],
        ["cases", "Client cases", "Work out a session for a made-up client"], ["study", "Quizzes", "Find it, name it and more, by subject or study guide"]] },
    ] },
    { id: "explore", n: "Explore", groups: [
      { items: [["atlas", "Atlas", "Points and channels on the body"], ["anatomy", "Anatomy", "Muscles, bones and organs in 3D"], ["connections", "Connections", "How any two things are linked"]] },
    ] },
    { id: "videos", n: "Videos", view: "videos" },
  ];
  /*
   * The header place a page belongs to: the menu it was last opened from, otherwise its first
   * listing, so Anatomy lights Explore when picked there and Learn from a link or search.
   */
  let picked = null;
  const placeOf = (view) => (picked && picked.view === view && Atlas.NAV.find((p) => p.id === picked.place))
    || Atlas.NAV.find((p) => p.view === view || (p.groups || []).some((g) => g.items.some(([v]) => v === view)));

  function markNav(view) {
    const place = placeOf(view);
    document.querySelectorAll("#nav .nav-top").forEach((t) => t.setAttribute("aria-current", place && t.dataset.place === place.id ? "page" : "false"));
    document.querySelectorAll("#nav .nav-menu a").forEach((a) => a.setAttribute("aria-current",
      a.getAttribute("href") === "#" + view && place && a.closest(".nav-menu").id === "menu-" + place.id ? "page" : "false"));
  }

  function buildNav() {
    const nav = $("#nav");
    nav.innerHTML = Atlas.NAV.map((p) => {
      if (p.view) return `<a class="nav-top" href="#${p.view}" data-place="${p.id}">${esc(p.n)}</a>`;
      const groups = p.groups.map((g) => `<div class="nav-group">${g.n ? `<p class="eyebrow">${esc(g.n)}</p>` : ""}${g.items.map(([v, n, d]) =>
        `<a href="#${v}">${esc(n)}${d ? `<span class="muted">${esc(d)}</span>` : ""}</a>`).join("")}</div>`).join("");
      return `<div class="nav-place"><button class="nav-top" type="button" data-place="${p.id}" aria-expanded="false" aria-controls="menu-${p.id}">${esc(p.n)}<span class="caret" aria-hidden="true"></span></button>
        <div class="nav-menu" id="menu-${p.id}" hidden><div class="nav-scope">${scopeSwitch()}<p class="muted">${esc(SCOPE_TIP)}</p></div>${groups}</div></div>`;
    }).join("");
    $("#scope").innerHTML = scopeSwitch();
    const close = (focus) => nav.querySelectorAll('button[aria-expanded="true"]').forEach((b) => {
      b.setAttribute("aria-expanded", "false");
      $("#" + b.getAttribute("aria-controls")).hidden = true;
      if (focus) b.focus();
    });
    nav.addEventListener("click", (e) => {
      const b = e.target.closest("button[aria-controls]");
      if (b) {
        const open = b.getAttribute("aria-expanded") === "true";
        close(false);
        if (!open) { b.setAttribute("aria-expanded", "true"); $("#" + b.getAttribute("aria-controls")).hidden = false; }
        return;
      }
      const a = e.target.closest(".nav-menu a");
      if (a) {
        picked = { view: a.getAttribute("href").slice(1), place: a.closest(".nav-menu").id.slice("menu-".length) };
        /* Picking the page already open changes no hash, so nothing else updates the header. */
        if (location.hash === a.getAttribute("href")) markNav(picked.view);
      }
      if (e.target.closest("a")) close(false);
    });
    document.addEventListener("click", (e) => { if (!e.target.closest("#nav")) close(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.querySelector('button[aria-expanded="true"]')) close(true); });
  }

  /* ---------- Routing ---------- */
  const VIEWS = ["today", "review", "flash", "exam", "guides", "cases", "foundations", "chuden", "organs", "katatheory", "videos", "atlas", "kata", "arts", "clock", "phases", "depth", "study", "lenses", "terms", "anatomy", "dzrsi", "connections"];
  const inited = {};
  function show(view, arg) {
    if (!VIEWS.includes(view)) view = "today";
    VIEWS.forEach((v) => { $("#view-" + v).classList.toggle("active", v === view); });
    markNav(view);
    if (!inited[view]) { inited[view] = true; (view === "atlas" ? initAtlas : Atlas.views[view])(); }
    if (view === "today") Atlas.todayRefresh();
    if (view === "review" || view === "flash") Atlas.reviewRefresh(view);
    if (view === "exam") Atlas.examRefresh();
    if (view === "guides") Atlas.guidesGo(arg);
    if (view === "cases") Atlas.casesGo(arg);
    if (view === "study") Atlas.studyGo(arg);
    if (Atlas.READING[view]) Atlas.readingGo(view, arg);
    if (view === "atlas" && !arg) clearPoint();
    else if (view === "atlas" && arg.ch) showChannel(arg.ch);
    else if (view === "atlas" && arg && Atlas.POINTS[arg]) {
      /* A classical point only shows under Everything; a search or channel filter hiding it is cleared. */
      if (!Atlas.isCourse(Atlas.POINTS[arg])) Atlas.setExam(false);
      if (!matches(Atlas.POINTS[arg])) {
        A.q = "";
        $("#q").value = "";
        A.chans = new Set(Object.keys(Atlas.CHANNELS));
        A.cats = new Set();
        refresh();
      }
      selectPoint(arg, false, true);
    }
    if (view === "kata" && arg !== undefined && Atlas.kataGo) Atlas.kataGo(arg);
    if (view === "anatomy" && arg && Atlas.anatomyGo) Atlas.anatomyGo(arg);
    if (view === "connections" && arg) Atlas.connectionsGo(arg);
    if (view === "arts" && arg) Atlas.artsGo(arg);
    if (view === "videos" && arg) Atlas.videosGo(arg);
    if (view === "phases" && arg) Atlas.phasesGo(arg);
    if (view === "dzrsi" && arg) Atlas.dzrsiGo(arg);
    if (view === "terms" && arg) Atlas.termsGo(arg);
    if (view === "lenses" && arg) Atlas.lensesGo(arg);
  }
  /*
   * Deep links: #p-<point>, #ch-<channel>, #kata-<step>, #m-<muscle>, #bone-<name>, #organ-<organ>, #knee-<part>, #lm-<landmark>,
   * #joint-<name>, #g-<muscle group>, #r-<body region>, #art-<number>, #c-<node>, #v-<video> (or #v-<video>~<chapter>), #sg-<study guide>,
   * #case-<client case>, #quiz-<subject>~<way> or #quiz-<study guide>~<topic>, #ph-<phase>, #dz-<DZRSI section>, #tm-<body term card id>, #cx-<complaint>, #r-<region>~<movement>~<muscle picked in its tour>, and a reading page section: #am-<Asian Medicine section>, #or-<organs section>,
 * #kt-<kata theory section>. The Atlas takes a point id or {ch}; Anatomy a muscle
   * id, {group}, {region} (with an optional move and muscle), {organ}, {knee}, {bone}, {lm} or {joint}; Connections a graph node key such as "p:LI4".
   */
  function hashFor(view, arg) {
    if (arg === undefined || arg === null || arg === "") return view;
    if (view === "atlas") return arg.ch ? "ch-" + arg.ch : "p-" + arg;
    if (view === "kata") return "kata-" + arg;
    if (view === "arts") return "art-" + arg;
    if (view === "videos") return "v-" + arg;
    if (view === "guides") return "sg-" + arg;
    if (view === "cases") return "case-" + arg;
    if (view === "study") return "quiz-" + arg;
    if (view === "phases") return "ph-" + arg;
    if (view === "dzrsi") return "dz-" + arg;
    if (view === "terms") return "tm-" + encodeURIComponent(arg);
    if (view === "lenses") return "cx-" + arg;
    if (Atlas.READING[view]) return Atlas.READING[view].pre + "-" + arg;
    if (view === "connections") return "c-" + encodeURIComponent(arg);
    if (view === "anatomy") {
      if (arg.organ) return "organ-" + arg.organ;
      if (arg.knee) return "knee-" + arg.knee;
      if (arg.bone) return "bone-" + encodeURIComponent(arg.bone);
      if (arg.lm) return "lm-" + arg.lm;
      if (arg.joint) return "joint-" + encodeURIComponent(arg.joint);
      if (arg.group) return "g-" + arg.group;
      if (arg.region) return "r-" + arg.region + (arg.move || arg.muscle ? "~" + (arg.move || "") : "") + (arg.muscle ? "~" + arg.muscle : "");
      return "m-" + arg;
    }
    return view;
  }
  Atlas.hashFor = hashFor;
  /* On a phone the header and controls fill the first screen, so opening one thing scrolls to its figure. */
  const FIGURE_OF = { atlas: "#view-atlas .stage", kata: "#view-kata .kata-figure", anatomy: "#anat-body .anat-figcol", connections: "#cx-body", videos: "#view-videos .videos-main",
    foundations: "#view-foundations .am-card", chuden: "#view-chuden .am-card",
    organs: "#view-organs .am-card", katatheory: "#view-katatheory .am-card", dzrsi: "#view-dzrsi .dz-card" };
  /* The tab a deep link opens, from its prefix; a bare tab name is that tab. */
  const PREFIX_VIEW = [["p-", "atlas"], ["ch-", "atlas"], ["kata-", "kata"], ["art-", "arts"], ["m-", "anatomy"], ["bone-", "anatomy"], ["organ-", "anatomy"], ["knee-", "anatomy"], ["lm-", "anatomy"], ["joint-", "anatomy"], ["g-", "anatomy"], ["r-", "anatomy"], ["c-", "connections"], ["v-", "videos"], ["sg-", "guides"], ["case-", "cases"], ["quiz-", "study"], ["ph-", "phases"], ["dz-", "dzrsi"], ["tm-", "terms"], ["cx-", "lenses"]];
  const viewOf = (h) => Atlas.readingPageOf(h) || (PREFIX_VIEW.find(([pre]) => h.startsWith(pre)) || [null, h])[1];
  let shownHash = null; // the hash the page shows now, so one navigation is handled once
  /* Tabs whose bare address shows a card of its own, so a pick from it is a step of its own. */
  const OWN_BARE = new Set(["atlas"]);

  /**
   * Record where the page is in the address, as a new step for the browser's Back button.
   * replace overwrites the current step instead: for automatic moves such as kata Play. The
   * first pick on a bare tab address (#kata) also replaces it, so a tab click and a pick are
   * one step back, not two; except on a tab whose bare address shows a card of its own (the
   * Atlas's Start here card), which Back returns to.
   */
  Atlas.setHash = function (hash, replace = false) {
    if (location.hash === "#" + hash) return;
    const cur = location.hash.slice(1) || "today";
    if (replace || (VIEWS.includes(cur) && !OWN_BARE.has(cur) && viewOf(hash) === cur)) history.replaceState(null, "", "#" + hash);
    else {
      history.replaceState({ y: window.scrollY }, "");
      history.pushState(null, "", "#" + hash);
    }
    shownHash = location.hash;
  };
  Atlas.go = function (view, arg) {
    Atlas.setHash(hashFor(view, arg));
    show(view, arg);
    const narrow = window.matchMedia("(max-width: 800px)").matches;
    const fig = narrow && arg !== undefined && arg !== null && FIGURE_OF[view] && $(FIGURE_OF[view]);
    /* Instant: a smooth scroll gets cut short while the tab builds its figure. */
    if (fig) fig.scrollIntoView({ block: "start" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };
  function fromHash() {
    shownHash = location.hash;
    const h = location.hash.slice(1);
    if (h.startsWith("p-")) return show("atlas", h.slice(2));
    if (h.startsWith("kata-")) return show("kata", Number(h.slice(5)));
    if (h.startsWith("m-")) return show("anatomy", h.slice(2));
    if (h.startsWith("ch-")) return show("atlas", { ch: h.slice(3) });
    if (h.startsWith("bone-")) return show("anatomy", { bone: decodeURIComponent(h.slice(5)) });
    if (h.startsWith("organ-")) return show("anatomy", { organ: h.slice(6) });
    if (h.startsWith("knee-")) return show("anatomy", { knee: h.slice(5) });
    if (h.startsWith("lm-")) return show("anatomy", { lm: h.slice(3) });
    if (h.startsWith("joint-")) return show("anatomy", { joint: decodeURIComponent(h.slice(6)) });
    if (h.startsWith("c-")) return show("connections", decodeURIComponent(h.slice(2)));
    if (h.startsWith("g-")) return show("anatomy", { group: h.slice(2) });
    if (h.startsWith("r-")) { const [region, move, muscle] = h.slice(2).split("~"); return show("anatomy", { region, move, muscle }); }
    if (h.startsWith("ph-")) return show("phases", h.slice(3));
    if (h.startsWith("dz-")) return show("dzrsi", h.slice(3));
    if (h.startsWith("tm-")) return show("terms", decodeURIComponent(h.slice(3)));
    if (h.startsWith("cx-")) return show("lenses", h.slice(3));
    if (h.startsWith("art-")) return show("arts", Number(h.slice(4)));
    if (h.startsWith("v-")) return show("videos", h.slice(2));
    if (h.startsWith("sg-")) return show("guides", h.slice(3));
    if (h.startsWith("case-")) return show("cases", h.slice(5));
    if (h.startsWith("quiz-")) return show("study", h.slice(5));
    const reading = Atlas.readingPageOf(h);
    if (reading) return show(reading, h.slice(Atlas.READING[reading].pre.length + 1));
    /* The intro was its own tab; its old links open it in Videos. */
    if (h === "intro" || h.startsWith("intro~")) return show("videos", h);
    show(h || "today");
  }

  /* Any [data-pt] button anywhere opens that point in the Atlas; [data-kata], [data-art] and [data-view] open theirs. */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pt]");
    if (b) { e.preventDefault(); Atlas.go("atlas", b.dataset.pt); return; }
    const k = e.target.closest("[data-kata]");
    if (k) { e.preventDefault(); Atlas.go("kata", Number(k.dataset.kata)); return; }
    const a = e.target.closest("[data-art]");
    if (a) { e.preventDefault(); Atlas.go("arts", Number(a.dataset.art)); return; }
    const v = e.target.closest("button[data-view]");
    if (v) { e.preventDefault(); Atlas.go(v.dataset.view); }
  });

  /* Muscle chips anywhere open the explorer; movement chips open Body Terms at that card. */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-muscle]");
    if (b) { e.preventDefault(); Atlas.go("anatomy", b.dataset.muscle); return; }
    const rg = e.target.closest("[data-region]");
    if (rg) { e.preventDefault(); Atlas.go("anatomy", { region: rg.dataset.region }); return; }
    const mv = e.target.closest("[data-move]");
    if (mv) {
      Atlas.go("terms");
      const card = document.querySelector(`.move[data-m="${mv.dataset.move}"]`);
      if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  /* ---------- Atlas view ---------- */
  const A = { figs: [], figs2d: [], fig3d: null, dim: Atlas.dim("atlas"), chans: new Set(Object.keys(Atlas.CHANNELS)), cats: new Set(), course: Atlas.examOnly(), q: "", layer: "primary", sel: null, points: true };

  function initAtlas() {
    const root = $("#view-atlas");
    const chRows = Object.keys(Atlas.CHANNELS).map((c) => Atlas.switchRow({
      name: Atlas.CHANNELS[c].name, code: c, swatch: Atlas.elColor(c), count: "", on: true, attrs: `data-ch="${c}" aria-label="${esc(Atlas.CHANNELS[c].name)}"`,
    })).join("");
    const catBtns = Object.keys(Atlas.CATEGORIES).map((k) => `<button class="chip" data-cat="${k}" aria-pressed="false" title="${esc(Atlas.CATEGORIES[k].tip)}">${esc(Atlas.CATEGORIES[k].label)}</button>`).join("");
    root.innerHTML = `
      <p class="view-intro">Tap a dot to open its card. Filled dots are the points the course names, a ring marks a Long Life point, and moving dashes show the direction Qi flows.</p>
      <div class="atlas">
        <aside class="rail">
          <div class="panel"><label class="eyebrow" for="q">Filter points</label>
            <input id="q" class="search" type="search" placeholder="headache, LI4, anger…" aria-describedby="q-hint" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false">
            <p class="muted" id="q-hint" style="font-size:12.5px;margin:6px 0 10px">Shows only the matching points on the body.</p>
            ${Atlas.scopeNote("the points the course names.", "also the classical points that link the channels.")}
            <div class="chips quick-filters" id="quick" role="group" aria-label="Quick filters">${QUICK.map((c) =>
              `<button class="chip" data-cat="${c}" aria-pressed="false" title="${esc(Atlas.CATEGORIES[c].tip)}">${esc(Atlas.CATEGORIES[c].label)}</button>`).join("")}</div></div>
          <div class="panel sw-panel">
            <h3>Channels</h3>
            <div class="sw-list" id="chs" role="group" aria-label="Channels">${chRows}</div>
            <div class="chips" style="margin-top:8px"><button class="chip" id="ch-all">All</button><button class="chip" id="ch-none">None</button></div>
            <p class="muted" style="font-size:12px;margin:6px 0 0">The number is how many of the points shown sit on that channel. Shift-click a channel to show only that one.</p>
          </div>
          <div class="panel sw-panel" id="atlas-body" hidden></div>
          <div class="panel sw-panel">
            <h3>Overlays</h3>
            <div class="sw-list" role="group" aria-label="Overlays">
              ${Atlas.switchRow({ name: "Points", on: true, attrs: 'id="ov-points"' })}
              ${Atlas.switchRow({ name: "Channel lines", on: true, attrs: 'id="ov-lines"' })}
              ${Atlas.switchRow({ name: "Animate flow", on: true, attrs: 'id="flow"' })}
              ${Atlas.switchRow({ name: "Always show labels", on: true, attrs: 'id="labels"' })}
            </div>
            <div class="seg" id="layer" style="margin-top:10px" role="group" aria-label="Channel layer">
              <button data-layer="primary" aria-pressed="true">Primary</button><button data-layer="sinew" aria-pressed="false">Sinew</button>
            </div>
            <p class="muted" style="font-size:12.5px;margin:8px 0 0" id="layer-note"></p>
          </div>
          <details class="panel fold rail-more" data-fold="atlas-filters">
            <summary>Point categories <span class="filter-count" id="filter-count"></span></summary>
            <div class="chips" id="cats" style="padding-bottom:14px">${catBtns}</div>
          </details>
        </aside>
        <section class="stage">
          <div class="stage-bar">
            <div class="region-bar" id="regions">
              ${[["full", "Whole body"], ["head", "Head"], ["upperBack", "Upper back"], ["abdomen", "Torso"], ["armL", "Arm"], ["handL", "Hand"], ["legL", "Leg"], ["footL", "Foot"]]
                .map(([k, l]) => `<button class="chip" data-zoom="${k}">${l}</button>`).join("")}
            </div>
            <span class="muted" id="count" style="font-size:13px"></span>
            <div class="seg" id="atlas-dim" role="group" aria-label="Figure type"><button data-dim="3d">3D</button><button data-dim="2d">2D</button></div>
          </div>
          <div class="figures" id="atlas-figs"><div id="fig-front"></div><div id="fig-back"></div></div>
          <div class="body3d" id="atlas-3d" hidden></div>
          <p class="muted" style="font-size:12.5px;margin:0" id="atlas-help"></p>
          <p class="v3d-credit">${Atlas.BODY_CREDIT}</p>
        </section>
        <aside class="detail panel sheet" id="detail" aria-live="polite"></aside>
      </div>`;

    const onPoint = (id) => selectPoint(id, true);
    A.figs2d = [new Atlas.Figure($("#fig-front"), "front", { onPoint }), new Atlas.Figure($("#fig-back"), "back", { onPoint })];
    A.figs2d.forEach((f) => f.setLabels($("#labels").checked));
    /* 3D shows one rotatable body in place of the two flat figures; the same filters drive both. */
    const setDim = (dim) => {
      A.dim = dim;
      Atlas.setDim("atlas", dim);
      $("#atlas-dim").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.dim === dim)));
      $("#atlas-figs").hidden = dim === "3d";
      $("#atlas-3d").hidden = dim !== "3d";
      $("#atlas-body").hidden = dim !== "3d";
      const moves = Atlas.coarse
        ? (dim === "3d" ? "Use two fingers to turn the body and pinch to zoom, and double-tap a spot to center on it; one finger scrolls the page. " : "Use two fingers to pan and pinch to zoom; one finger scrolls the page. ")
        : dim === "3d" ? "Drag to turn the body, scroll or pinch to zoom, right-drag to move. " : "Scroll or pinch to zoom, drag to pan. ";
      $("#atlas-help").textContent = moves + (dim === "3d" ? "Points sit on the skin; turn it off or fade it to see the muscles under them. " : "") + "Positions are approximate study guides; always locate points by palpation.";
      if (dim === "3d" && !A.fig3d) {
        A.fig3d = new Atlas.Figure3D($("#atlas-3d"), { onPoint, panel: $("#atlas-body") });
        A.fig3d.setFlow($("#flow").checked);
        A.fig3d.setLabels($("#labels").checked);
        A.fig3d.setLines($("#ov-lines").checked);
      }
      A.figs = dim === "3d" ? [A.fig3d] : A.figs2d;
      refresh();
      if (A.sel) selectPoint(A.sel, false);
    };
    $("#atlas-dim").addEventListener("click", (e) => { const b = e.target.closest("[data-dim]"); if (b && b.dataset.dim !== A.dim) setDim(b.dataset.dim); });

    $("#q").addEventListener("input", (e) => { A.q = e.target.value.trim().toLowerCase(); refresh(); });
    $("#layer").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      A.layer = b.dataset.layer;
      $("#layer").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      refresh();
    });
    /* Both figure types follow these, so switching between 2D and 3D keeps them. */
    const allFigs = () => [...A.figs2d, A.fig3d].filter(Boolean);
    $("#flow").addEventListener("change", (e) => allFigs().forEach((f) => f.setFlow(e.target.checked)));
    $("#labels").addEventListener("change", (e) => allFigs().forEach((f) => f.setLabels(e.target.checked)));
    $("#ov-lines").addEventListener("change", (e) => allFigs().forEach((f) => f.setLines(e.target.checked)));
    $("#ov-points").addEventListener("change", (e) => { A.points = e.target.checked; refresh(); });
    $("#chs").addEventListener("click", (e) => {
      const b = e.target.closest("input[data-ch]"); if (!b) return;
      const c = b.dataset.ch;
      if (e.shiftKey) A.chans = new Set([c]);
      else if (b.checked) A.chans.add(c); else A.chans.delete(c);
      refresh();
    });
    $("#ch-all").addEventListener("click", () => { A.chans = new Set(Object.keys(Atlas.CHANNELS)); refresh(); });
    $("#ch-none").addEventListener("click", () => { A.chans = new Set(); refresh(); });
    document.addEventListener("scopechange", (e) => { A.course = e.detail; refresh(); if (A.sel) renderDetail(A.sel); });
    const toggleCat = (e) => {
      const b = e.target.closest("[data-cat]"); if (!b) return;
      const k = b.dataset.cat;
      if (A.cats.has(k)) A.cats.delete(k); else A.cats.add(k);
      refresh();
    };
    $("#cats").addEventListener("click", toggleCat);
    $("#quick").addEventListener("click", toggleCat);
    $("#regions").addEventListener("click", (e) => {
      const b = e.target.closest("[data-zoom]"); if (!b) return;
      A.figs.forEach((f) => f.zoomTo(Atlas.REGIONS[b.dataset.zoom]));
    });
    setDim(A.dim);
    Atlas.bindSheet($("#detail"));
    if (!A.sel) renderDetail(null);
  }

  function matches(p) {
    if (p.ch && !A.chans.has(p.ch)) return false;
    if (!p.ch && A.chans.size === 0) return false;
    return matchesBesideChannel(p);
  }

  /** The point filters other than the channel switches. */
  function matchesBesideChannel(p) {
    if (!A.points) return false;
    if (A.course && !Atlas.isCourse(p)) return false;
    if (A.cats.size && ![...A.cats].some((c) => p.cats.includes(c))) return false;
    if (A.q) {
      const hay = [p.id, p.code, p.py, p.en, p.alt, p.hz, p.ch && chName(p.ch), p.loc, ...(p.fx || []), ...(p.course || []).map((c) => c.t)]
        .filter(Boolean).join(" ").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      const q = A.q.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "");
      if (!hay.replace(/\s+/g, "").includes(q) && !hay.includes(A.q)) return false;
    }
    return true;
  }

  function refresh() {
    /* Each channel's count is how many points it would show, whatever the channel switches say. */
    const shown = {};
    Object.values(Atlas.POINTS).forEach((p) => { if (p.ch && matchesBesideChannel(p)) shown[p.ch] = (shown[p.ch] || 0) + 1; });
    document.querySelectorAll("#chs input[data-ch]").forEach((b) => {
      b.checked = A.chans.has(b.dataset.ch);
      b.closest(".sw-row").querySelector(".sw-count").textContent = shown[b.dataset.ch] || 0;
    });
    document.querySelectorAll("#cats [data-cat], #quick [data-cat]").forEach((b) => b.setAttribute("aria-pressed", A.cats.has(b.dataset.cat) ? "true" : "false"));
    $("#layer-note").innerHTML = A.layer === "primary"
      ? "Primary channels: the organ pathways. Points live here. Dashes run in the direction of Qi flow."
      : `Sinew (myofascial) channels: the layer DZRRT massages directly, in four groups of three. They have no points, and their flow runs from the fingers and toes toward where each group ends. ${Atlas.badge("general", "Areas approximate", "Drawn as the skin near each group's channels; the course describes the groups, not their exact edges.")}
        <span class="sinew-key">${Atlas.SINEW_GROUPS.map((g) => `<span><span class="sw-swatch" style="background:${g.color}"></span><b>${esc(g.name)}</b> (${g.chs.join(", ")}): ${esc(g.on)}, ending on ${esc(g.end)}</span>`).join("")}</span>
        <span class="muted">Meridian Theory pt 2 slides; Handbook 3.27-3.28.</span>`;
    A.figs.forEach((f) => { f.setLayer(A.layer); f.showChannels(A.chans); f.filterPoints(matches); });
    const n = Object.values(Atlas.POINTS).filter(matches).length;
    $("#count").textContent = `${n} of ${Object.keys(Atlas.POINTS).length} points`;
    const on = [...A.cats].filter((c) => !QUICK.includes(c)).length;
    $("#filter-count").textContent = on ? `${on} on` : "";
  }

  /** zoom: frame the point on the flat figures too (the 3D body always turns to it). */
  function selectPoint(id, push, zoom = false) {
    if (!Atlas.POINTS[id]) return;
    if (!inited.atlas) { inited.atlas = true; initAtlas(); }
    A.sel = id;
    const p = Atlas.POINTS[id];
    A.figs.forEach((f) => { f.select(id); f.highlight(p.ch ? [p.ch] : [], [id]); });
    if (zoom && A.dim === "2d") A.figs2d.forEach((f) => f.zoomToPoint(id));
    if (push) Atlas.setHash("p-" + id);
    renderDetail(id);
    /* On a phone the details would sit two screens below the figures, so they slide up over them. */
    if (push || zoom) Atlas.openSheet($("#detail"));
  }

  /*
   * Phone bottom sheet: a ".sheet" panel sits in the page on wider screens and slides up over
   * it on a phone once opened. It closes with its X, Escape, or a downward swipe on its bar;
   * whatever it shows stays selected. The panel's content starts with Atlas.sheetBar().
   */
  const closeSheet = (box) => { box.classList.remove("sheet-open"); box.style.transform = ""; };
  Atlas.sheetBar = (label) => `<div class="sheet-bar"><span class="sheet-grip" aria-hidden="true"></span>
        <button class="sheet-close" type="button" aria-label="${label}">×</button></div>`;
  Atlas.openSheet = (box) => { if (window.matchMedia("(max-width: 800px)").matches) box.classList.add("sheet-open"); };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.querySelectorAll(".sheet.sheet-open").forEach(closeSheet); });
  Atlas.bindSheet = function (box) {
    const close = () => closeSheet(box);
    box.addEventListener("click", (e) => { if (e.target.closest(".sheet-close")) close(); });
    let y0 = null;
    box.addEventListener("touchstart", (e) => { if (e.target.closest(".sheet-bar")) y0 = e.touches[0].clientY; }, { passive: true });
    box.addEventListener("touchmove", (e) => {
      if (y0 === null) return;
      box.style.transform = `translateY(${Math.max(0, e.touches[0].clientY - y0)}px)`;
    }, { passive: true });
    box.addEventListener("touchend", (e) => {
      if (y0 === null) return;
      const dy = e.changedTouches[0].clientY - y0;
      y0 = null;
      if (dy > 70) close(); else box.style.transform = "";
    });
  }

  /** Show one channel alone, highlighted, on the whole body. */
  function showChannel(code) {
    if (!Atlas.CHANNELS[code]) return;
    if (!inited.atlas) { inited.atlas = true; initAtlas(); }
    A.chans = new Set([code]);
    refresh();
    A.figs.forEach((f) => { f.highlight([code], []); f.zoomTo(Atlas.REGIONS.full); });
  }
  Atlas.selectPoint = selectPoint;
  /* The Atlas with no point picked (#atlas, or Back from a point): nothing selected, and the Start here card. */
  function clearPoint() {
    if (!A.sel) return;
    A.sel = null;
    A.figs.forEach((f) => { f.select(null); f.highlight([], []); });
    renderDetail(null);
  }

  /* Categories offered beside the search, before More filters. */
  const QUICK = ["longlife", "kata"];

  /* ---------- Detail panel ---------- */
  /* Muscles near a point named on its card before the rest fold under "more". */
  const NEAR_SHOWN = 4;
  function kataSteps(id) { return Atlas.KATA.filter((s) => s.pts.includes(id)); }
  Atlas.kataSteps = kataSteps;

  function renderDetail(id) {
    const box = $("#detail");
    if (!id) {
      const ll = Object.values(Atlas.POINTS).filter((p) => p.cats.includes("longlife"));
      box.innerHTML = `<div class="d-section"><span class="eyebrow">Start here</span>
        <h2 style="font-size:24px">The Long Life points</h2>
        <p>The five points the kata marks as Long Life points. Click one to explore it, or pick any dot on the body.</p>
        <div class="chips">${ll.map((p) => `<button class="chip" data-pt="${p.id}"><span class="dot" style="color:${Atlas.pointColor(p)}"></span>${esc(Atlas.pointLabel(p.id))}</button>`).join("")}</div></div>
        <div class="d-section"><h4>How to read the map</h4>
        <ul><li>Colors are the Five Phases: <span class="el-wood">Wood</span>, <span class="el-fire">Fire</span>, <span class="el-earth">Earth</span>, <span class="el-metal">Metal</span>, <span class="el-water">Water</span>, and <span class="el-none">extra points</span>.</li>
        <li>Filled dots are named in the course; hollow dots are classical points included to show how the channels connect.</li>
        <li>Text marked <span class="tag-outside">general TCM</span> comes from standard Chinese medicine, not the course material.</li></ul></div>`;
      return;
    }
    const p = Atlas.POINTS[id];
    const ch = p.ch ? Atlas.CHANNELS[p.ch] : null;
    const part = Atlas.pointParts(p);
    const near = Atlas.musclesNear(id).filter((m) => m.exam || !Atlas.examOnly());
    const shown = near.slice(0, NEAR_SHOWN), more = near.slice(NEAR_SHOWN);
    const muscleLinks = (list) => list.map((m) => `<a href="#m-${m.id}">${esc(m.n)}</a>`).join(", ");
    const web = `${webSVG(p)}
        <div class="legend">${WEB_KINDS.map(([k, t]) => `<span><svg class="web-key" viewBox="0 0 24 8" aria-hidden="true"><path class="edge edge-${k}" d="M1,4 H23"/>${k === "pair" ? '<path class="edge edge-pair-gap" d="M1,4 H23"/>' : ""}</svg>${t}</span>`).join("")}</div>
        <div class="legend web-phases"><span>Dot color = Five Phase:</span>${Object.values(Atlas.ELEMENTS).map((e) => `<span><b class="web-dot" style="color:var(${e.color})"></b>${e.name}</span>`).join("")}<span><b class="web-dot" style="color:var(--extra)"></b>Du / Ren</span><span><b class="web-dot hollow"></b>No phase (kata step)</span></div>
        ${Atlas.shapeKey(["point", "channel", "phase", "emotion", "kata"])}
        <button class="chip" id="cx-open" style="margin-top:8px">Explore its connections →</button>`;
    const fn = Atlas.footnotes();
    /* General TCM (names, the WHO location, tips, actions, pairings) shows only under Everything. */
    const general = !Atlas.examOnly();
    box.innerHTML = `
      ${Atlas.sheetBar("Close the point details")}
      <button class="chip back-chip" type="button" data-view="atlas">← Start here: the Long Life points</button>
      ${part.head}
      ${Atlas.pointGlance(p, fn, { pic: false })}
      ${ch ? `<div class="linked" style="margin-top:12px"><button class="chip" id="solo" style="color:${Atlas.elColor(p.ch)}" title="Show only this channel on the body"><span class="dot"></span>Show only ${esc(p.ch)}</button></div>` : ""}
      ${near.length ? `<h4 class="card-h">Muscles near it</h4><p class="near-list">${muscleLinks(shown)}</p>
        ${more.length ? `<details class="fold-more"><summary>${more.length} more nearby</summary><p class="near-list">${muscleLinks(more)}</p></details>` : ""}
        <p class="muted near-note">Closest first, and approximate: from the muscles' drawn lines of pull.</p>` : ""}
      <div class="folds">
        ${general ? Atlas.fold("pt-find", `Finding it by touch ${GENERAL}`, `<p>${esc(p.find)}</p>`) : ""}
        ${general ? Atlas.fold("pt-fx", `Traditional actions ${GENERAL}`, part.fx) : ""}
        ${general && p.combos && p.combos.length ? Atlas.fold("pt-combos", `Classical pairings ${GENERAL} <span class="fold-sum">${esc(p.combos.map((c) => code(c.w)).join(", "))}</span>`,
          p.combos.map((c) => `<div class="combo"><div>${ptLink(c.w)} <b>${esc(c.n)}</b></div><div class="muted" style="font-size:13.5px">${esc(c.t)}</div></div>`).join("")) : ""}
        ${Atlas.fold("pt-web", "Connection web", web)}
        ${ch ? Atlas.fold("pt-channel", `${esc(ch.name)} channel`, Atlas.channelFacts(p.ch)) : ""}
      </div>
      ${fn.list()}`;
    const solo = $("#solo", box);
    if (solo) solo.addEventListener("click", () => { A.chans = new Set([p.ch]); refresh(); });
    $("#cx-open", box).addEventListener("click", () => Atlas.go("connections", "p:" + p.id));
    box.querySelectorAll(".web .node").forEach((n) => n.addEventListener("click", () => {
      const t = n.dataset;
      if (t.wpt) selectPoint(t.wpt, true);
      else if (t.wch) { A.chans = new Set([t.wch]); refresh(); }
      else if (t.wkata) Atlas.go("kata", Number(t.wkata));
      else if (t.wview) Atlas.go(t.wview);
    }));
    box.scrollTop = 0;
  }

  /** A point's facts in pieces, shared by the Atlas panel and the Connections card. */
  const GENERAL = Atlas.badge("general", "general TCM", "From standard Chinese medicine, not the course material. Shown under Everything only.");
  /**
   * A point's facts in pieces, shared by the Atlas panel and the Connections card. The head names
   * the point as the course does; its pinyin, characters and English name are general TCM and
   * show under Everything, beside the general categories and traditional actions.
   */
  Atlas.pointParts = function (p) {
    const badges = (course) => p.cats.filter((c) => Boolean(Atlas.CATEGORIES[c].course) === course)
      .map((c) => Atlas.badge(course ? "course" : "general", Atlas.CATEGORIES[c].label, Atlas.CATEGORIES[c].tip)).join("");
    const general = !Atlas.examOnly(), cats = badges(false);
    return {
      head: `<div class="d-head">
        ${general ? `<div class="d-hz" style="color:${Atlas.pointColor(p)}">${esc(p.hz)}</div>` : ""}
        <div class="d-code">${esc(code(p.id))}</div>
        ${p.name ? `<div class="d-names"><b>${esc(p.name.t)}</b></div>` : ""}
        ${general ? `<div class="d-names muted">${esc(p.py)} · ${esc(p.en)} ${GENERAL}</div>` : ""}
      </div>
      <div class="chips">${badges(true)}</div>`,
      fx: `${cats ? `<div class="chips" style="margin-bottom:8px">${cats}</div>` : ""}<ul>${p.fx.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>`,
    };
  };
  /**
   * A point's tested facts: caution, where, channel, its kata steps and what the course says.
   * Where is the course's own wording; the WHO location joins it under Everything, labelled
   * general. fn collects the sources. pic adds the window on the body,
   * for a card that sits away from the body figures.
   */
  Atlas.pointGlance = function (p, fn, { pic = true } = {}) {
    const ch = p.ch ? Atlas.CHANNELS[p.ch] : null;
    const rows = [], steps = kataSteps(p.id);
    if (p.where) rows.push(["Where", `${esc(p.where.t)}${fn.cite(p.where.ref)}`, "", true]);
    if (p.use) rows.push(["Used for", `${esc(p.use.t)}${fn.cite(p.use.ref)}`, "", !p.where]);
    if (!Atlas.examOnly()) rows.push(["Standard location", esc(p.loc), GENERAL]);
    rows.push(["Channel", ch ? Atlas.chLink(p.ch) : "Extra point", ch ? Atlas.channelMeta(p.ch) : "Not on one of the 14 channels"]);
    if (steps.length) rows.push(["Kata", steps.map((st) => `<button class="linkish" type="button" data-kata="${Atlas.KATA.indexOf(st)}">${String(st.n).includes("-") ? "Steps" : "Step"} ${esc(st.n)}, ${esc(st.t)}</button>`).join("<br>")]);
    const html = `${p.caut ? `<div class="caution"><b>Caution.</b> ${esc(p.caut)}</div>` : ""}
      ${Atlas.glance(rows, pic ? Atlas.pointPic(p) : "")}
      ${p.course && p.course.length ? `<h4 class="card-h">In the course</h4>
        <ul class="card-list">${p.course.map((c) => `<li>${Atlas.linkText(c.t, "p-" + p.id)}${fn.cite(c.ref)}</li>`).join("")}</ul>` : ""}`;
    return html;
  };
  /** A channel's limb, Yin/Yang division, phase and horary time on one line. */
  Atlas.channelMeta = function (c) {
    const ch = Atlas.CHANNELS[c], el = ch.el ? Atlas.ELEMENTS[ch.el] : null;
    return `${esc(ch.limb)} ${esc(ch.div)}${el ? ` · ${el.name} ${el.hz}` : ""}${ch.time ? ` · ${fmtTime(ch.time)}` : ""}`;
  };
  /** A channel's organ, surface path and sinew channel, with its reference. */
  Atlas.channelFacts = function (c) {
    const ch = Atlas.CHANNELS[c], fn = Atlas.footnotes();
    return `${Atlas.glance([
        ["On the surface", esc(ch.surface)],
        ...(ch.sinewStart ? [["Sinew channel", `${esc(ch.sinewStart)} to ${esc(ch.sinewEnd)}`]] : []),
        ...(ch.time ? [["Its two hours", fmtTime(ch.time)]] : []),
      ])}
      <div class="card-prose" style="margin-top:12px"><p>${esc(ch.organ)}${fn.cite(ch.ref)}</p></div>${fn.list()}`;
  };

  function fmtTime([a, b]) {
    const f = (h) => `${((h + 11) % 12) + 1}${h < 12 || h === 24 ? "am" : "pm"}`;
    return `${f(a)}–${f(b)}`;
  }
  Atlas.fmtTime = fmtTime;

  /* Radial graph of everything a point connects to. */
  /* Each kind of link has its own line style; color is left to the Five Phases, as on the figures. */
  const WEB_KINDS = [["channel", "Channel / element"], ["pair", "Point pairing"], ["related", "Related"], ["kata", "Kata"], ["emotion", "Emotion"]];
  function webSVG(p) {
    const nodes = [];
    const add = (n) => { if (!nodes.some((m) => m.key === n.key) && nodes.length < 18) nodes.push(n); };
    if (p.ch) {
      const ch = Atlas.CHANNELS[p.ch];
      add({ key: "ch" + p.ch, label: `${p.ch} channel`, ch: p.ch, kind: "channel", type: "channel", col: Atlas.elColor(p.ch) });
      if (ch.el) add({ key: "el", label: Atlas.ELEMENTS[ch.el].name, view: "phases", kind: "channel", type: "phase", col: `var(${Atlas.ELEMENTS[ch.el].color})` });
      if (ch.pair) add({ key: "ch" + ch.pair, label: ch.pair, sub: "partner channel", ch: ch.pair, kind: "channel", type: "channel", col: Atlas.elColor(ch.pair) });
    }
    (p.combos || []).forEach((c) => Atlas.POINTS[c.w] && add({ key: c.w, label: code(c.w), sub: c.n, pt: c.w, kind: "pair", type: "point", col: Atlas.pointColor(Atlas.POINTS[c.w]) }));
    Object.values(Atlas.POINTS).forEach((q) => (q.combos || []).forEach((c) => c.w === p.id && add({ key: q.id, label: code(q.id), sub: c.n, pt: q.id, kind: "pair", type: "point", col: Atlas.pointColor(q) })));
    for (const k in Atlas.PHASES.emotions) {
      const e = Atlas.PHASES.emotions[k];
      if (e.pts.includes(p.id)) add({ key: "emo" + k, label: e.e, view: "phases", kind: "emotion", type: "emotion", col: `var(${Atlas.ELEMENTS[k].color})` });
    }
    kataSteps(p.id).slice(0, 3).forEach((s) => add({ key: "k" + s.n, label: `Step ${s.n}`, kata: Atlas.KATA.indexOf(s), kind: "kata", type: "kata", col: "var(--muted)", hollow: true }));
    (p.rel || []).forEach((r) => Atlas.POINTS[r] && add({ key: r, label: code(r), pt: r, kind: "related", type: "point", col: Atlas.pointColor(Atlas.POINTS[r]) }));
    if (p.cats.includes("longlife")) Object.values(Atlas.POINTS).filter((q) => q.cats.includes("longlife") && q.id !== p.id)
      .forEach((q) => add({ key: q.id, label: code(q.id), sub: "Long Life", pt: q.id, kind: "related", type: "point", col: Atlas.pointColor(q) }));

    const R = 112, n = nodes.length || 1;
    const parts = nodes.map((nd, i) => {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      const x = Math.cos(a) * R, y = Math.sin(a) * R;
      const lx = Math.cos(a) * (R + 14), ly = Math.sin(a) * (R + 14);
      const anchor = Math.abs(Math.cos(a)) < 0.3 ? "middle" : Math.cos(a) > 0 ? "start" : "end";
      const data = nd.pt ? `data-wpt="${nd.pt}"` : nd.ch ? `data-wch="${nd.ch}"` : nd.kata !== undefined ? `data-wkata="${nd.kata}"` : nd.view ? `data-wview="${nd.view}"` : "";
      const cx = x * 0.45, cy = y * 0.45 + 10;
      const d = `M0,0 Q${cx.toFixed(1)},${cy.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`;
      /* A point pairing is a double line: a wide stroke with a surface-colored stroke down its middle. */
      return `<path class="edge edge-${nd.kind}" d="${d}"/>${nd.kind === "pair" ? `<path class="edge edge-pair-gap" d="${d}"/>` : ""}
        <g class="node" ${data} tabindex="0"><title>${esc(nd.label)}, ${Atlas.nodeTypeName(nd.type)}</title>${Atlas.nodeShape(nd.type, x, y, 7, nd.col, nd.hollow)}
        <text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="${anchor}">${esc(nd.label)}</text>
        ${nd.sub ? `<text x="${lx.toFixed(1)}" y="${(ly + 13).toFixed(1)}" text-anchor="${anchor}" style="fill:var(--muted);font-size:7.5px">${esc(nd.sub)}</text>` : ""}</g>`;
    }).join("");
    return `<svg class="web" viewBox="-185 -150 370 305" role="img" aria-label="Connections of ${esc(code(p.id))}">${parts}
      <circle r="20" fill="${Atlas.pointColor(p)}"/><text class="center-text" text-anchor="middle" y="4" style="fill:var(--surface)">${esc(code(p.id))}</text></svg>`;
  }

  /* ---------- Boot ---------- */
  Atlas.views = Atlas.views || {};
  window.addEventListener("DOMContentLoaded", () => {
    initTheme();
    buildNav();
    /* Sticky panels sit below the header via --below-header; the header grows as its tabs wrap. */
    const header = $("header.top");
    new ResizeObserver(() => {
      const covered = getComputedStyle(header).position === "sticky" ? header.offsetHeight : 0;
      document.documentElement.style.setProperty("--below-header", `${covered + 12}px`);
    }).observe(header);
    /* Back and Forward fire popstate, and a tab link also fires hashchange; handle each move once. */
    /* The page restores Back's scroll itself, after the view has rebuilt what was on screen. */
    history.scrollRestoration = "manual";
    const onNav = () => {
      if (location.hash === shownHash) return;
      fromHash();
      const y = history.state && history.state.y;
      if (y) requestAnimationFrame(() => window.scrollTo(0, y));
    };
    window.addEventListener("popstate", onNav);
    window.addEventListener("hashchange", onNav);
    fromHash();
  });
})();
