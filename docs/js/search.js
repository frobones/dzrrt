/*
 * Site search: the header box finds the site's pages, points, channels, kata steps,
 * Seifukujitsu arts, muscle groups, muscles, bones, landmarks, joints, the reading page
 * sections, the Standards and History sections, the Five Phases, body terms, video chapters, study
 * guides, the Two Lenses complaints and client cases, and opens the one picked in its own tab, selected, zoomed and
 * highlighted, in that tab's 2D or 3D figure.
 *
 * Matching runs in two passes. Every word typed must appear in an entry's names or its
 * details (actions, attachments, location...); those exact hits rank first. Then Fuse.js
 * (docs/vendor/fuse-7.5.0, Apache-2.0, loaded on first use) adds names that are close to
 * what was typed, so misspelt anatomy and pinyin still find their match. Typo matching
 * looks at names only: in long details it would match almost anything.
 */
window.Atlas = window.Atlas || {};

(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => Atlas.esc(s);
  const FUSE_URL = new URL("../vendor/fuse-7.5.0/fuse.basic.min.mjs", document.currentScript.src).href;
  /* Result groups show in this order, after any group with a closer match: pages, reading, then anatomy (muscle groups before single muscles), then points, then the rest. */
  const KINDS = { page: "Pages", reading: "Reading pages", dzrsi: "Standards and History", phase: "Five Phases", term: "Body terms", region: "Body regions", group: "Muscle groups", muscle: "Muscles", bone: "Bones", organ: "Organs", knee: "The knee", point: "Points", landmark: "Landmarks", joint: "Joints", channel: "Channels", kata: "Kata steps", art: "Seifukujitsu arts",
    complaint: "Complaints", video: "Video chapters", guide: "Study guides", case: "Client cases" };
  const PER_KIND = 6;
  /* Lower case, accents dropped ("Hégǔ" -> "hegu"), so typing needs no special characters. */
  const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  /* Every string inside a data entry, for the details an entry matches on. */
  const strings = (o) => (typeof o === "string" ? [o] : Array.isArray(o) ? o.flatMap(strings) : o && typeof o === "object" ? Object.values(o).flatMap(strings) : []);
  /* Codes also match without spaces or dashes: "LI 4" and "li-4" find LI4. */
  const squash = (s) => norm(s).replace(/[\s\-]+/g, "");

  let index = null, fuse = null;

  /** One entry per searchable thing: what to show, what to match, and where it opens. */
  function build() {
    const out = [];
    const add = (kind, label, sub, names, text, onExam, go) =>
      out.push({ kind, label, sub, names: names.filter(Boolean).map(norm), text: norm(text), onExam, go });
    for (const p of Object.values(Atlas.POINTS)) {
      const ch = p.ch && Atlas.CHANNELS[p.ch];
      add("point", Atlas.pointLabel(p.id), [p.py, ch && ch.name].filter(Boolean).join(" · "),
        [p.id, p.code, p.name && p.name.t, p.py, p.en, p.alt], [p.loc, ...(p.fx || []), ...(p.course || []).map((c) => c.t), ch && ch.name].join(" "),
        Atlas.isCourse(p), () => Atlas.go("atlas", p.id));
    }
    for (const [code, c] of Object.entries(Atlas.CHANNELS)) {
      add("channel", `${c.name} channel`, code, [c.name, code, c.alias], [c.limb, c.surface].join(" "), true,
        () => Atlas.go("atlas", { ch: code }));
    }
    Atlas.KATA.forEach((s, i) => {
      const grp = Atlas.KATA_GROUPS.find((g) => g.id === s.g);
      add("kata", `Step ${s.n} · ${s.t}`, grp.name, [s.t, `step ${s.n}`], [s.note, grp.name].join(" "), true, () => Atlas.go("kata", i));
    });
    for (const m of Atlas.MUSCLES) {
      add("muscle", m.n, m.group || m.region, [m.n, m.group], [m.o, m.i, m.a, m.nerve, m.region].join(" "), Boolean(m.exam),
        () => Atlas.go("anatomy", m.id));
    }
    for (const a of Atlas.ARTS) {
      add("art", `#${a.n} ${a.jp}`, a.en, [a.jp, a.en, `#${a.n}`, `art ${a.n}`], [a.tech, ...a.areas].join(" "), true,
        () => Atlas.go("arts", a.n));
    }
    for (const r of Atlas.MUSCLE_REGIONS) {
      const ms = r.areas.flatMap(Atlas.areaMuscles);
      add("region", r.n, `Body region · ${ms.length} muscles and their movements`, [r.n, ...r.aka],
        [...r.intro, ...r.moves.map((x) => `${x.n} ${x.term}`), ...ms.map((id) => Atlas.MUSCLES.find((m) => m.id === id).n)].join(" "), true,
        () => Atlas.go("anatomy", { region: r.id }));
    }
    for (const g of Atlas.MUSCLE_GROUPS) {
      add("group", g.n, `Muscle group · ${g.members.length} muscles`, [g.n, ...g.aka],
        [g.loc, g.act, ...g.members.map((id) => Atlas.MUSCLES.find((m) => m.id === id).n)].join(" "), g.exam,
        () => Atlas.go("anatomy", { group: g.id }));
    }
    const boneNames = new Set(Atlas.BONES.map((b) => b.name));
    for (const b of Atlas.BONES) {
      add("bone", b.name, b.region, [b.name], [...(b.landmarks || []), b.notes].join(" "), Atlas.boneOnExam(b.name),
        () => Atlas.go("anatomy", { bone: b.name }));
    }
    for (const o of Atlas.ORGAN_LIST) {
      add("organ", o.n, `Organ · ${Atlas.ORGAN_SYSTEMS[o.sys].n}`, [o.n], [o.where, Atlas.ORGAN_SYSTEMS[o.sys].n].join(" "), true, () => Atlas.go("anatomy", { organ: o.id }));
    }
    for (const o of Atlas.KNEE_PARTS) {
      add("knee", o.n, `The knee · ${o.kind || Atlas.KNEE_GROUPS[o.sys].one}`, [o.n, o.aka], [o.joins, o.does, o.note, "knee"].join(" "), true, () => Atlas.go("anatomy", { knee: o.id }));
    }
    /* Landmarks off the bone list (fascia, the hyoid) have nowhere to open. */
    for (const [id, l] of Object.entries(Atlas.LANDMARKS)) {
      if (!boneNames.has(l.b)) continue;
      add("landmark", l.n, `Landmark on the ${l.b}`, [l.n], l.b, Atlas.boneOnExam(l.b), () => Atlas.go("anatomy", { lm: id }));
    }
    for (const j of Atlas.JOINTS) {
      add("joint", j.name, j.type || "Joint", [j.name], [...(j.ligaments || []), ...(j.movements || []), ...(j.bones || []), j.notes].join(" "), true,
        () => Atlas.go("anatomy", { joint: j.name }));
    }
    for (const place of Atlas.NAV) {
      for (const g of place.groups || []) for (const [view, n, d] of g.items) {
        add("page", n, [place.n, g.n].filter(Boolean).join(" · "), [n], [d, g.n, g.ref].join(" "), true, () => Atlas.go(view));
      }
    }
    for (const [part, label] of [["standards", "Standards of Practice"], ["history", "History"]]) {
      for (const sec of Atlas.DZRSI[part]) {
        const qs = Atlas.DZRSI.questions.filter((q) => q.sec === sec.id);
        add("dzrsi", sec.t, `${label} · Handbook ${sec.ref}`, [sec.t], [sec.lead, ...strings(sec.groups), sec.note, ...qs.flatMap((q) => [q.q, q.a])].join(" "), true,
          () => Atlas.go("dzrsi", sec.id));
      }
    }
    const P = Atlas.PHASES;
    P.order.forEach((k, i) => {
      const e = Atlas.ELEMENTS[k], o = P.organs[k];
      add("phase", e.name, `One of the Five Phases · ${P.emotions[k].e}`, [e.name, `${e.name} phase`],
        [P.emotions[k].e, ...[o.yin, o.yang, o.yin2, o.yang2].filter(Boolean).map((c) => Atlas.CHANNELS[c].name), ...P.rows.map((r) => r[i + 1]), P.types[k], "sheng ko five phases elements"].join(" "), true,
        () => Atlas.go("phases", k));
    });
    const T = Atlas.TERMS;
    for (const d of T.directions) add("term", `${d.a} and ${d.b}`, "Directions", [d.a, d.b, d.aAlt, d.bAlt], [d.da, d.db, d.plain].join(" "), true, () => Atlas.go("terms", "dir-" + d.id));
    for (const p of T.planes) add("term", p.t, "Planes", [p.t], p.d, true, () => Atlas.go("terms", "plane-" + p.id));
    for (const m of T.moves) add("term", m.n || [m.a.t, m.b && m.b.t].filter(Boolean).join(" and "), "Movements", [m.n, m.a.t, m.b && m.b.t], [m.a.d, m.b && m.b.d, m.mus].join(" "), true, () => Atlas.go("terms", "move-" + m.id));
    for (const g of T.glossary) add("term", g.t, T.cats[g.cat], [g.t, g.alt], g.d, true, () => Atlas.go("terms", "g-" + g.t.toLowerCase()));
    for (const [id, v] of Object.entries(Atlas.VIDEOS)) {
      v.chapters.forEach((c, i) => add("video", c.title, `Video: ${v.title}`, [c.title], v.title, true,
        () => Atlas.go("videos", `${id}~${i}`)));
    }
    for (const g of Atlas.GUIDES) {
      add("guide", `${g.n} study guide`, `Study guide · ${g.ref}`, [g.n, `${g.n} study guide`], g.items.map((x) => x.t).join(" "), true, () => Atlas.go("guides", g.id));
    }
    for (const x of Atlas.LENSES.complaints) {
      add("complaint", x.name, "A common complaint, through both lenses", [x.name], [x.west, x.east].join(" "), true, () => Atlas.go("lenses", x.id));
    }
    for (const c of Atlas.CASES) add("case", c.n, `Client case · ${c.exam}`, [c.n], strings(c).join(" "), true, () => Atlas.go("cases", c.id));
    for (const { page, s, R } of Atlas.readingSections()) {
      add("reading", s.t, `${R.data.t} · ${Atlas.readingRef(s.ref)}`, [s.t],
        [s.lead, ...s.groups.flatMap((g) => [g.h, ...g.items])].join(" "), true, () => Atlas.go(page, s.id));
    }
    return out;
  }

  function loadFuse() {
    if (fuse !== null) return;
    fuse = false; // loading
    import(FUSE_URL).then(({ default: Fuse }) => {
      fuse = new Fuse(index, { keys: ["names"], threshold: 0.34, ignoreLocation: true, minMatchCharLength: 3, includeScore: true });
      if ($("#site-q").value.trim()) render();
    }).catch((err) => {
      /* Search still works without typo matching; the reason goes to the console. */
      console.error("Fuzzy search failed to load", err);
    });
  }

  /**
   * Ranked entries: exact hits (names before details), then close name matches. Words under
   * three letters ("li", "4") match names only, or "li 4" would hit every step 4 and LI mention.
   * Names also match with the spaces taken out, so "gallbladder" finds Gall Bladder.
   */
  function search(q) {
    const words = norm(q).split(/\s+/).filter(Boolean), whole = squash(q);
    const scored = [];
    for (const e of index) {
      const names = e.names.join(" ");
      const inNames = words.every((w) => names.includes(w)) || squash(names).includes(whole);
      const inAll = inNames || words.every((w) => names.includes(w) || (w.length > 2 && e.text.includes(w)));
      if (!inAll) continue;
      const code = e.names.some((n) => squash(n) === whole);
      const starts = e.names.some((n) => n.startsWith(words[0]));
      scored.push({ e, rank: code ? 0 : starts && inNames ? 1 : inNames ? 2 : 3 });
    }
    scored.sort((a, b) => a.rank - b.rank || a.e.label.length - b.e.label.length);
    const hits = scored.map((s) => ({ e: s.e, close: false, rank: s.rank }));
    /* Under four letters, nearly every name is "close"; short codes like "li4" match exactly instead. */
    if (fuse && whole.length >= 4) {
      const seen = new Set(hits.map((h) => h.e));
      for (const r of fuse.search(norm(q), { limit: 40 })) if (!seen.has(r.item)) hits.push({ e: r.item, close: true, rank: 4 });
    }
    return hits;
  }

  let shown = [], active = -1;
  function render() {
    const q = $("#site-q").value.trim(), box = $("#site-results");
    if (q.length < 2) { close(); return; }
    const hits = search(q), groups = {};
    for (const h of hits) (groups[h.e.kind] ??= []).push(h);
    shown = [];
    const exam = Atlas.examOnly();
    /* A group with a better match (an exact or leading name) comes first; otherwise KINDS order. */
    const best = (k) => Math.min(...groups[k].map((h) => h.rank));
    const html = Object.keys(KINDS).filter((k) => groups[k]).sort((a, b) => best(a) - best(b)).map((k) => {
      const list = groups[k], more = list.length - PER_KIND;
      return `<div class="sr-group" role="group" aria-label="${KINDS[k]}"><h4>${KINDS[k]}</h4>${list.slice(0, PER_KIND).map((h) => {
        const i = shown.push(h) - 1;
        return `<div class="sr-item" role="option" id="sr-${i}" data-i="${i}" aria-selected="false">
          <span class="sr-label">${esc(h.e.label)}</span>
          <span class="sr-sub">${esc(h.e.sub || "")}${h.close ? ' <span class="sr-tag">close match</span>' : ""}${exam && !h.e.onExam ? ' <span class="sr-tag">Everything</span>' : ""}</span></div>`;
      }).join("")}${more > 0 ? `<p class="sr-more">${more} more; add a word to narrow it down</p>` : ""}</div>`;
    }).join("");
    box.innerHTML = html || `<p class="sr-none">Nothing matches "${esc(q)}". Try a point code like LI4, or part of a name.</p>`;
    box.hidden = false;
    place();
    $("#site-q").setAttribute("aria-expanded", "true");
    setActive(shown.length ? 0 : -1);
  }
  /**
   * The results are wider than the search box and hang right-aligned under it, which fits while
   * the box ends the header. Once the header wraps and the box sits at the left edge, they would
   * run off screen, so they shift to stay 16px inside the window.
   */
  function place() {
    const box = $("#site-results"), s = $(".site-search").getBoundingClientRect(), w = box.offsetWidth;
    const left = Math.max(16 - s.left, Math.min(s.width - w, innerWidth - 16 - w - s.left));
    box.style.left = `${left}px`;
    box.style.right = "auto";
  }
  window.addEventListener("resize", () => { if (!$("#site-results").hidden) place(); });
  function setActive(i) {
    active = i;
    document.querySelectorAll("#site-results .sr-item").forEach((el) => el.setAttribute("aria-selected", String(Number(el.dataset.i) === i)));
    const el = i >= 0 && document.getElementById("sr-" + i);
    $("#site-q").setAttribute("aria-activedescendant", el ? el.id : "");
    if (el) el.scrollIntoView({ block: "nearest" });
  }
  function close() {
    $("#site-results").hidden = true;
    $("#site-q").setAttribute("aria-expanded", "false");
    shown = [];
    active = -1;
  }
  function open(i) {
    const h = shown[i];
    if (!h) return;
    $("#site-q").value = "";
    close();
    $("#site-q").blur();
    h.e.go();
  }

  const input = $("#site-q");
  const ready = () => { index ??= build(); loadFuse(); };
  input.addEventListener("focus", ready);
  input.addEventListener("input", () => { ready(); render(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && shown.length) { e.preventDefault(); setActive((active + 1) % shown.length); }
    else if (e.key === "ArrowUp" && shown.length) { e.preventDefault(); setActive((active - 1 + shown.length) % shown.length); }
    else if (e.key === "Enter") { e.preventDefault(); open(active); }
    else if (e.key === "Escape") { input.value = ""; close(); input.blur(); }
  });
  $("#site-results").addEventListener("mousedown", (e) => e.preventDefault()); // keep focus so the click lands
  $("#site-results").addEventListener("click", (e) => { const it = e.target.closest(".sr-item"); if (it) open(Number(it.dataset.i)); });
  input.addEventListener("blur", () => setTimeout(close, 0));
  /* "/" jumps to the search box from anywhere but a text field. */
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !e.target.matches("input, textarea, select, [contenteditable]")) { e.preventDefault(); input.focus(); }
  });
})();
