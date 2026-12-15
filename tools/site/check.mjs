#!/usr/bin/env node
/*
 * Checks the study site before it is published, and exits 1 with a list of problems if any
 * check fails. It runs the site's own scripts (in index.html order) in Node against a stub
 * page, so it tests the same review deck the browser builds.
 *
 *   node tools/site/check.mjs docs
 *
 * Checks:
 * - The review deck has no duplicate keys or empty answers.
 * - Every study guide term in exam-terms.mjs has a review card.
 * - Every study guide checklist item has cards, and each of its card prefixes matches one.
 * - Every review card counts towards at least one study guide checklist item.
 * - Every link in the guides and reading pages, and every review card's own link, opens something that exists.
 * - Every point a point, kata step or emotion names exists.
 * - Every point's 3D position faces the way the figures show it: one seen on the front figure faces forward.
 * - Every point a kata step names is one the course names (a course category), so a step never
 *   shows a point the course doesn't teach.
 * - Each written exam can make a full 50-question practice exam, and can ask every one of its cards.
 * - Every question card has three different wrong answers, and its right answer isn't far longer
 *   or shorter than all of them.
 * - Every client case answers the same five questions, each point with a course source, and has
 *   no link to a point or kata step its text already links.
 * - No fixed element id is written in two files: every view stays in the page once opened, and
 *   a lookup by id finds the first one, so a second view with the same id writes into the first.
 * - Every review card cites a course source, and no source on the site cites the class notes,
 *   except the glossary terms the owner approved (FROM_CLASS).
 * - Every muscle view the quizzes use names real muscles, and every exam muscle can be shown.
 * - No review card asks general knowledge (a point's WHO location, finding tip, actions or
 *   pairings; the muscle guide's text; a general body term, reading group or pathogen
 *   approach) unless the card carries a general badge.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { EXAM_TERMS } from "./exam-terms.mjs";

const root = process.argv[2];
if (!root) {
  console.error("Usage: node tools/site/check.mjs <site folder>");
  process.exit(2);
}

/** Runs the site's classic scripts in a sandbox whose DOM answers every call with a no-op. */
function loadSite(dir) {
  const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script src="(js\/[^"?]+)"/g)].map((m) => m[1]);
  const views = [...html.matchAll(/id="view-([a-z]+)"/g)].map((m) => m[1]);
  const stub = new Proxy(function () {}, {
    get: (_, k) => (k === Symbol.toPrimitive ? () => "" : k === "length" ? 0 : stub),
    apply: () => stub,
    construct: () => stub,
  });
  const ctx = {
    console, URL, setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame: () => 0,
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    document: new Proxy({ currentScript: { src: "http://localhost/js/x.js" }, baseURI: "http://localhost/" }, { get: (t, k) => (k in t ? t[k] : stub) }),
    location: { hash: "", href: "http://localhost/" }, history: stub, navigator: { userAgent: "" },
    addEventListener() {}, removeEventListener() {}, CustomEvent: class {}, MutationObserver: class { observe() {} disconnect() {} },
    getComputedStyle: () => stub, innerWidth: 1200, innerHeight: 800,
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const s of scripts) vm.runInContext(fs.readFileSync(path.join(dir, s), "utf8"), ctx, { filename: s });
  return { Atlas: ctx.Atlas, views };
}

const { Atlas, views } = loadSite(root);
const problems = [];
const fail = (what, fix) => problems.push(`${what}\n    ${fix}`);
const deck = Atlas.deck();
const keys = deck.map((c) => c.key);
const textOf = (c) => [c.title, c.sub, ...c.facts.flat(), c.context || ""].join(" ").replace(/<[^>]+>/g, "");

/* The deck */
const seen = new Set();
for (const k of keys) {
  if (seen.has(k)) fail(`Two review cards share the key ${k}.`, "Give one of them a different id in its data file.");
  seen.add(k);
}
for (const c of deck) {
  if (c.facts.some(([, v]) => !v)) fail(`The review card ${c.key} has an empty answer.`, "Fill in the missing field in its data file.");
}

/* Study guide terms */
for (const { guide, term, pattern } of EXAM_TERMS) {
  const hit = pattern.startsWith("key:")
    ? keys.some((k) => k.startsWith(pattern.slice(4)))
    : deck.some((c) => new RegExp(pattern, "i").test(textOf(c)));
  if (!hit) fail(`Study guide ${guide} asks for "${term}", but no review card covers it.`, "Add a review question or a card for it, or fix its pattern in tools/site/exam-terms.mjs if a card covers it in other words.");
}

/* Links: what a hash opens */
const videoChapter = (id, ch) => {
  const v = Atlas.VIDEOS[id];
  return Boolean(v) && (ch === undefined || Boolean(v.chapters[Number(ch)]));
};
const sections = Atlas.readingSections();
const RESOLVERS = [
  [/^v-([^~]+)(?:~(\d+))?$/, (m) => videoChapter(m[1], m[2])],
  [/^kata-(\d+)$/, (m) => Boolean(Atlas.KATA[Number(m[1])])],
  [/^art-(\d+)$/, (m) => Atlas.ARTS.some((a) => String(a.n) === m[1])],
  [/^p-(.+)$/, (m) => Boolean(Atlas.POINTS[m[1]])],
  [/^ch-(.+)$/, (m) => Boolean(Atlas.CHANNELS[m[1]])],
  [/^m-(.+)$/, (m) => Atlas.MUSCLES.some((x) => x.id === m[1])],
  [/^g-(.+)$/, (m) => Atlas.MUSCLE_GROUPS.some((x) => x.id === m[1])],
  [/^r-([^~]+)(?:~(.+))?$/, (m) => Atlas.MUSCLE_REGIONS.some((x) => x.id === m[1] && (!m[2] || x.moves.some((mv) => mv.id === m[2])))],
  [/^cx-(.+)$/, (m) => Atlas.LENSES.complaints.some((x) => x.id === m[1])],
  [/^ph-(.+)$/, (m) => Atlas.PHASES.order.includes(m[1])],
  [/^dz-(.+)$/, (m) => [...Atlas.DZRSI.standards, ...Atlas.DZRSI.history].some((s) => s.id === m[1])],
  [/^tm-(dir|plane)-(.+)$/, (m) => Atlas.TERMS[m[1] === "dir" ? "directions" : "planes"].some((x) => x.id === m[2])],
  [/^tm-pose-(.+)$/, (m) => Atlas.TERMS.positions.some((x) => x.id === m[1])],
  [/^tm-move-(.+)$/, (m) => Atlas.TERMS.moves.some((x) => x.id === m[1])],
  [/^tm-g-(.+)$/, (m) => Atlas.TERMS.glossary.some((x) => x.t.toLowerCase() === decodeURIComponent(m[1]))],
  [/^bone-(.+)$/, (m) => Atlas.BONES.some((x) => x.name === decodeURIComponent(m[1]))],
  [/^organ-(.+)$/, (m) => m[1] === "all" || Atlas.ORGAN_LIST.some((o) => o.id === m[1])],
  [/^knee-(.+)$/, (m) => m[1] === "all" || Atlas.KNEE_PARTS.some((o) => o.id === m[1])],
  [/^joint-(.+)$/, (m) => Atlas.JOINTS.some((x) => x.name === decodeURIComponent(m[1]))],
  [/^lm-(.+)$/, (m) => Boolean(Atlas.LANDMARKS[m[1]])],
  [/^sg-([^~]+)(?:~(.+))?$/, (m) => Atlas.GUIDES.some((g) => g.id === m[1] && (!m[2] || g.items.some((it) => it.id === m[2])))],
  [/^case-(.+)$/, (m) => Atlas.CASES.some((x) => x.id === m[1])],
  [/^quiz-([^~]+)(?:~(.+))?$/, (m) => Atlas.GUIDES.some((g) => g.id === m[1] && (!m[2] || Atlas.guideTopics(g).some((t) => t.id === m[2])))],
];
function opens(hash) {
  if (Atlas.readingPageOf(hash)) return sections.some(({ R, s }) => `${R.pre}-${s.id}` === hash);
  for (const [re, ok] of RESOLVERS) {
    const m = hash.match(re);
    if (m) return ok(m);
  }
  return views.includes(hash);
}
const links = [];
const walk = (x, where) => {
  if (Array.isArray(x)) {
    if (x.length === 2 && typeof x[0] === "string" && typeof x[1] === "string" && /^[a-z]/.test(x[0]) && !x[0].includes(" ")) links.push([x[0], where]);
    else x.forEach((y) => walk(y, where));
  } else if (x && typeof x === "object") Object.entries(x).forEach(([k, v]) => (k === "go" || k === "watch" || k === "see" || Array.isArray(v) || typeof v === "object") && walk(v, where));
};
for (const g of Atlas.GUIDES) for (const item of g.items) walk(item.go || [], `study guide ${g.id}, item ${item.id}`);
for (const o of Atlas.ORGAN_LIST) links.push([`or-${o.sec}`, `organ ${o.id}`]);
for (const c of Atlas.CASES) for (const { k } of Atlas.CASE_STEPS) for (const p of c.steps[k] || []) if (p.go) links.push([p.go[0], `client case ${c.id}, ${k}`]);
for (const x of Atlas.LENSES.complaints) links.push(["case-" + x.case, `the Two Lenses complaint ${x.id}`]);
for (const { R, s } of sections) {
  if (s.watch) links.push([s.watch[0], `reading section ${R.pre}-${s.id}`]);
  for (const l of s.see || []) links.push([l[0], `reading section ${R.pre}-${s.id}`]);
}
for (const c of deck) links.push([c.open.replace(/^#/, ""), `the review card ${c.key}`]);
for (const [hash, where] of links) {
  if (!opens(hash)) fail(`The link #${hash} in ${where} opens nothing.`, "Point it at a page, section, video chapter or item that exists.");
}

/* Study guide cards */
for (const { id, items } of Atlas.GUIDES) {
  for (const item of items) {
    if (!item.cards || !item.cards.length) fail(`Study guide ${id} item ${item.id} has no review cards.`, "List the card key prefixes that test it in its cards field (data/guides.js).");
    for (const p of item.cards || []) {
      if (!keys.some((k) => k.startsWith(p))) fail(`Study guide ${id} item ${item.id} counts cards starting "${p}", but there are none.`, "Fix the prefix in data/guides.js, or add the cards.");
    }
  }
}
const counted = Atlas.GUIDES.flatMap((g) => g.items.flatMap((item) => item.cards || []));
for (const k of keys) {
  if (!counted.some((p) => k.startsWith(p))) fail(`The review card ${k} counts towards no study guide item, so Today's progress leaves it out.`, "Add its key, or a prefix that matches it, to the cards field of the item it belongs to (data/guides.js).");
}

/* Point references */
const point = (id, where) => {
  if (!Atlas.POINTS[id]) fail(`${where} names the point ${id}, which doesn't exist.`, "Fix the id, or add the point to data/points-1.js or points-2.js.");
};
for (const p of Object.values(Atlas.POINTS)) {
  (p.rel || []).forEach((r) => point(r, `Point ${p.id}'s rel`));
  (p.combos || []).forEach((c) => point(c.w, `Point ${p.id}'s combos`));
}
/* A point the 2D figure sees from the front or back has skin facing that way in 3D. Points on the
   edge of a hand, a foot or the waist show on both figures, so they may face a little away from one. */
const FACES_AWAY = -0.5;
for (const p of Object.values(Atlas.POINTS)) {
  const at = Atlas.PT2D[p.id], spots = Atlas.P3D[p.id];
  if (!spots || !spots.length) { fail(`Point ${p.id} has no 3D position.`, "Regenerate data/body-3d.js (AGENTS.md, Study site)."); continue; }
  for (const [view, sign] of [["front", 1], ["back", -1]]) {
    const seen = at ? at[view][2] === 1 : p.v === view;
    if (seen && spots.some((s) => s[5] * sign < FACES_AWAY)) fail(`Point ${p.id} shows on the ${view} figure, but its 3D position faces the other way.`,
      "Its label and dot would sink into the body. Check its 2D position, then regenerate data/body-3d.js (AGENTS.md, Study site).");
  }
}
Atlas.KATA.forEach((s) => (s.pts || []).forEach((r) => point(r, `Kata step ${s.n}`)));
Atlas.KATA.forEach((s) => (s.pts || []).filter((r) => Atlas.POINTS[r] && !Atlas.isCourse(Atlas.POINTS[r])).forEach((r) =>
  fail(`Kata step ${s.n} names ${r}, which the course doesn't name.`,
    "List only points the handbook, a class handout or the slides name for that step, and give the point a course category (kata, handout or handbook) with a course note that cites it.")));
for (const p of Object.values(Atlas.POINTS)) {
  if (!Atlas.isCourse(p) && (p.course || []).length) fail(`Point ${p.id} has course notes, but no course source names it.`,
    "Remove its course notes: tying a point to a kata area or topic the course gives without naming the point is our reading, not the course's. If a course source does name it, give it a course category and a name.");
  if (Atlas.isCourse(p) && !(p.name && p.name.t && p.name.ref)) fail(`Course point ${p.id} has no name from the course.`,
    "Give it name: { t, ref }, the name a course source prints for it, with that source.");
  if (Atlas.isCourse(p) && !(p.where || p.use)) fail(`Course point ${p.id} says neither where the course puts it nor what the course uses it for.`,
    "Give it where: { t, ref } in the course's own terms, or use: { t, ref } when no course source locates it; review cards ask only these.");
  for (const k of ["where", "use"]) if (p[k] && !(p[k].t && p[k].ref)) fail(`Point ${p.id}'s ${k} needs both text and a source.`, `Write ${k}: { t, ref }.`);
}
Object.entries(Atlas.PHASES).forEach(([k, ph]) => JSON.stringify(ph, (key, v) => (key === "pts" && Array.isArray(v) ? v.forEach((r) => point(r, `Phase ${k}`)) || v : v)));

/* Course sources: the handbook, the 2026 slides and handouts, and Netter. */
const COURSE_REF = /Handbook|^\d|Netter|slide|handout|Meridian|Types of Pain|Pathogens/i;
for (const c of Atlas.CASES) {
  for (const { k } of Atlas.CASE_STEPS) {
    if (!(c.steps[k] || []).length) fail(`The client case ${c.id} has no answer for "${k}".`, "Add it to data/cases.js, or say there that the course or the story leaves it open.");
    for (const p of c.steps[k] || []) {
      if (!p.t || !p.ref || !COURSE_REF.test(p.ref)) fail(`The client case ${c.id}, ${k}, has a point without a course source.`, "Give it t and ref in data/cases.js.");
      if (p.go && /^(p|kata)-/.test(p.go[0])) fail(`The client case ${c.id}, ${k}, links ${p.go[0]} twice.`, "Remove go: the page already links points and kata steps named in the text.");
    }
  }
}
for (const c of deck) if (!c.ref || !COURSE_REF.test(c.ref)) fail(`The review card ${c.key} cites no course source (${c.ref || "no ref"}).`,
  "Give it the handbook label, slide, handout or Netter plate it comes from. A fact no course source gives belongs under Everything, not in the review deck.");
/* Glossary terms the owner approved from class, though no course source has them. */
const FROM_CLASS = new Set(["DSS, Reverse DSS", "OATS", "QOSP"]);
const refsSeen = new Set();
const refWalk = (x, where) => {
  if (!x || typeof x !== "object" || refsSeen.has(x)) return;
  refsSeen.add(x);
  for (const [k, v] of Object.entries(x)) {
    if (typeof v === "string" && /^(ref|src|westRef|eastRef)$/.test(k) && /\bclass\b|zoom/i.test(v) && !FROM_CLASS.has(x.t)) fail(`${where} cites the class notes (${v}).`,
      "The class notes are not a site source: cite the handbook, a slide, a handout or Netter, or remove the item.");
    else refWalk(v, where);
  }
};
for (const k of Object.keys(Atlas).filter((k) => k !== "VIDEOS" && /^[A-Z]/.test(k))) refWalk(Atlas[k], `Atlas.${k}`);

/* General knowledge stays out of the review deck unless the card says it is general. */
const general = [];
const addGen = (v, from) => [].concat(v || []).forEach((t) => typeof t === "string" ? general.push([t, from]) : t && t.t && general.push([t.t, from]));
for (const p of Object.values(Atlas.POINTS)) {
  addGen(p.loc, `${p.id}'s WHO location`); addGen(p.find, `${p.id}'s finding tip`); addGen(p.fx, `${p.id}'s actions`);
  (p.combos || []).forEach((c) => addGen(c.t, `${p.id}'s pairings`));
}
for (const [id, g] of Object.entries(Atlas.MUSCLE_GUIDE)) for (const k of ["does", "find", "tight"]) addGen(g[k], `the ${id} guide's ${k}`);
const T = Atlas.TERMS;
T.directions.filter((d) => d.gen).forEach((d) => addGen([d.da, d.db], `the general term ${d.a}`));
T.moves.filter((m) => m.gen).forEach((m) => addGen([m.a.d, m.b && m.b.d], `the general movement ${m.n || m.a.t}`));
T.moves.filter((m) => m.musGen).forEach((m) => addGen(m.mus, `the ${m.a.t} muscles`));
T.glossary.filter((g) => g.gen || g.tcm).forEach((g) => addGen(g.d, `the general term ${g.t}`));
for (const { s } of sections) (s.groups || []).filter((g) => g.gen).forEach((g) => addGen(g.items, `the general group ${g.h || ""} in ${s.id}`));
Atlas.PATHOGENS.filter((p) => p.gen).forEach((p) => addGen(p.tx, `the general approach to ${p.n || p.id}`));
const asked = general.filter(([t]) => t.length >= 25);
for (const c of deck.filter((d) => !d.gen)) {
  const text = [...c.facts.map(([, v]) => v), c.context || ""].join(" ");
  const hit = asked.find(([t]) => text.includes(t));
  if (hit) fail(`The review card ${c.key} asks general knowledge: ${hit[1]}.`,
    "Ask only what a course source says; general knowledge shows under Everything. A worksheet question the course leaves unanswered may stay, with gen set so the card is badged general.");
}

/* Practice exams */
for (const e of Atlas.WRITTEN_EXAMS) {
  const qs = Atlas.examQuestions(e.id, 50);
  if (qs.length < 50) fail(`The ${e.n} practice exam can make only ${qs.length} of 50 questions.`, "Add cards for that exam, or check why exam.js finds too few wrong options.");
  for (const q of qs) {
    if (new Set(q.opts).size !== 4 || !q.opts.includes(q.right)) fail(`A ${e.n} question from ${q.card.key} lacks four different choices.`, "Check the card's facts in its data file.");
  }
}

/* Every exam card can be asked: ten seeded runs (the same every time) must reach each one. */
for (const e of Atlas.WRITTEN_EXAMS) {
  let seed = 1;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647, reached = new Set();
  for (let run = 0; run < 10; run++) Atlas.examQuestions(e.id, Infinity, rand).forEach((q) => reached.add(q.card.key));
  for (const c of deck.filter((d) => e.decks.includes(d.exam) && !reached.has(d.key))) {
    fail(`The ${e.n} practice exam never asks ${c.key}.`, "Its facts give themselves away or have too few look-alike options: write wrong answers for one in data/exam-wrong.js.");
  }
}

/*
 * Question cards bring their own three wrong answers (x in their data file), shaped like the
 * right answer: a right answer far longer or shorter than every wrong one gives itself away.
 */
const SHAPE_RATIO = 1.6, SHORT = 24;
const written = (c) => Object.entries(c.wrong || {});
for (const k of Object.keys(Atlas.EXAM_WRONG)) {
  if (!keys.includes(k)) fail(`data/exam-wrong.js has wrong answers for ${k}, which is no review card.`, "Use the card's key as review.js builds it, or remove the entry.");
}
for (const c of deck.filter((d) => d.facts.length === 1 && d.facts[0][0] === "Answer" && !(d.wrong && d.wrong.Answer))) {
  fail(`The question card ${c.key} needs three different wrong answers.`, "Give it x: [three wrong answers] in its data file, each clearly wrong by the course.");
}
for (const c of deck) for (const [label, list] of written(c)) {
  const right = (c.facts.find(([k]) => k === label) || [])[1], wrong = list || [];
  if (!right) { fail(`${c.key} has wrong answers for "${label}", a fact it doesn't have.`, "Match the label to one of the card's facts in review.js."); continue; }
  if (wrong.length !== 3 || new Set([right, ...wrong]).size !== 4) {
    fail(`${c.key} needs three different wrong answers for "${label}".`, "Write three wrong answers for it in its data file, each clearly wrong by the course.");
    continue;
  }
  const lens = wrong.map((w) => w.length), most = Math.max(...lens), least = Math.min(...lens);
  const stands = (right.length > SHORT && right.length > SHAPE_RATIO * most) || (least > SHORT && right.length * SHAPE_RATIO < least);
  if (stands) fail(`The right answer of ${c.key} ("${label}") is far ${right.length > most ? "longer" : "shorter"} than all its wrong answers.`, "Rewrite the wrong answers to about the right answer's length and detail, so length doesn't give it away.");
}

/* The quizzes' muscle views (data/anatomy-views.js) */
const muscleIds = new Set(Atlas.MUSCLES.map((m) => m.id));
const modelMap = JSON.parse(fs.readFileSync(path.join(root, "models", "muscle-map.json"), "utf8"));
for (const id of [...Object.keys(Atlas.MUSCLE_VIEWS), ...Atlas.MUSCLES_UNSEEN]) {
  if (!muscleIds.has(id)) fail(`data/anatomy-views.js lists ${id}, which is no muscle.`, "Use the muscle's id from data/anatomy-muscles.js.");
}
for (const [id, view] of Object.entries(Atlas.MUSCLE_VIEWS)) {
  for (const h of (view.hide || []).filter((x) => !modelMap[x])) fail(`The view of ${id} in data/anatomy-views.js hides ${h}, which has no 3D pieces.`, "Use the id of a muscle in docs/models/muscle-map.json.");
  if (Boolean(view.off) !== Boolean(view.hide || view.also || view.ribs)) fail(`The view of ${id} in data/anatomy-views.js takes muscles off without saying so, or the other way round.`, "Set off to what the caption should name, along with hide, also or ribs.");
}
for (const { id } of Atlas.FIND.muscle.items) {
  if (!modelMap[id] || Atlas.MUSCLE_LAYERS[id] === undefined) fail(`The quizzes ask ${id} on the 3D body, but it has no 3D pieces or no layer.`, "Add it to Atlas.MUSCLES_UNSEEN in data/anatomy-views.js, or give it a layer in data/anatomy-layers.js.");
}
for (const m of Atlas.MUSCLES.filter((x) => x.exam && Atlas.MUSCLES_UNSEEN.has(x.id))) fail(`The exam muscle ${m.id} is left out of the Find it quiz.`, "Give it a view in data/anatomy-views.js instead.");

/* Element ids */
const idFiles = {};
for (const f of ["index.html", ...fs.readdirSync(path.join(root, "js")).filter((f) => f.endsWith(".js")).map((f) => "js/" + f)]) {
  for (const [, id] of fs.readFileSync(path.join(root, f), "utf8").matchAll(/\bid="([a-z][a-z0-9-]*)"/g)) (idFiles[id] ??= new Set()).add(f);
}
for (const [id, files] of Object.entries(idFiles)) {
  if (files.size > 1) fail(`The element id "${id}" is written in ${[...files].join(" and ")}.`, "Rename one of them: an id must be unique on the page, and every view stays in the page once opened.");
}

if (problems.length) {
  console.error(`The site check found ${problems.length} problem${problems.length > 1 ? "s" : ""}:\n`);
  console.error(problems.map((p) => `- ${p}`).join("\n"));
  process.exit(1);
}
console.log(`Site check passed: ${deck.length} cards, ${EXAM_TERMS.length} study guide terms, ${links.length} links.`);
