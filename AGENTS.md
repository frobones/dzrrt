# AGENTS.md

Guidance for AI agents working with this Danzan Ryu Restorative Therapy (DZRRT) study
collection. The user is studying the DZRSI Chuden Ichi program (formerly "Module 2"),
whose Asian Medicine material draws on Traditional Chinese Medicine (TCM). Typical
work here is exam prep, quizzes, explaining concepts, and connecting the kata to
channel theory.

## Repository contents

The repository has three parts:

- **`source/`** holds the original course documents. Treat it as read-only: never edit,
  rename, or overwrite the originals. It is gitignored because the handbook is
  copyrighted. Never commit it or force-add it.
- **`docs/`** holds the Chuden Point Atlas, a static study site meant for GitHub Pages.
  See [Study site](#study-site) below.
- **`video/`** holds the explainroo projects for the site's narrated videos. See
  [Videos](#videos) below.

| File | What it is | How to read it |
| --- | --- | --- |
| `CHUDEN ICHI-full.pdf` | The DZRSI *Chuden Ichi Program Student Handbook*: 298 pages in six sections. This is the primary source. | Text layer is good: `pdftotext -layout -f N -l N` |
| `Asian Med 2026 Meridian Theory.pdf` | Class slides, Meridian Theory part 1. Covers the ocean/depth analogy, channel depth layers, and the "shallows vs depths" points LI 4 and ST 36. | **Image only, no text layer.** Render with `pdftoppm -r 70 -png` and view the images. |
| `Asian Med 2026 Mod 2 Meridian pt 2 (1).pptx` | Class slides, Meridian Theory part 2. Covers the sinew channels and which kata lines they cover, plus points ST 36, LI 4 and GB 20. | Unzip it and read the `<a:t>` runs in `ppt/slides/slideN.xml`. The speaker notes are empty. |
| `Asian Med Mod 2 Pathogens and Emotions (1).pdf` | Instructor handout on the six external pathogens and the seven emotions. Asks "How would you treat X with DZRRT?" It answers with zones and points for the emotions, but leaves the question open for the pathogens. | Text layer OK |
| `Asian Med Mod 2 Types of Pain PDF.pdf` | Instructor handout "Pathophysiology of Pain", by a DZRSI Program Instructor. Covers the six pain types and the Eight Entities applied to pain. | Text layer OK |
| `Anatomy Coloring Book.pdf` | *Netter's Anatomy Coloring Book*, the course's anatomy text (Handbook 4.54). 387 pages in 11 chapters; each plate is a text page followed by a figure page. Chapter 2 (skeletal, plates 2-1 to 2-20) is PDF pages 33–74 and chapter 3 (muscular, 3-1 to 3-32) is pages 77–143: plate 2-n starts on PDF page 31 + 2n, and plate 3-n on 75 + 2n. | Text layer OK. Origin/insertion tables interleave their columns, so rebuild rows with care. |

The last slide of the Meridian Theory PDF duplicates slide 1 of the pptx.

### Class notes

The user's own class notes for the whole course live in a Google Doc, outside the
repository:
<https://docs.google.com/document/d/1SzE8p9yyB3TD_9jtz062XGyj4WhP6vXHhOm2V-oUgHA/edit?usp=sharing>

- Check them for class techniques, terms and abbreviations that the handbook and
  handouts don't use.
- Read them as plain text by fetching the document's `/export?format=txt` URL. The
  response redirects to a `googleusercontent.com` export host.
- They are informal and may abbreviate or paraphrase what was said in class. Treat
  them as a record of what was taught, not as an authority that overrides the handbook.

## Handbook map

Each footer carries a **handbook page label** such as `3.30` (section.page).
**Always cite by that label**, for example "Handbook 3.30". The PDF page is the
label's page number plus a fixed offset for its section:

| Section | Labels | PDF pages | Offset | Contents |
| --- | --- | --- | --- | --- |
| 0 Contents | 0.2–0.8 | 2–8 | — | Master table of contents |
| 1 Program Catalog | 1.1–1.14 | 9–22 | +8 | Hours, prerequisites, textbooks, exams and grading, attendance, conduct |
| 2 DZRRT Applications | 2.1–2.60 | 23–82 | +22 | Client care, contraindications, skin conditions, pregnancy, **the 60-step Kata (2.35–2.47)**, Seifukujitsu arts (2.49–2.60) |
| 3 Asian Medicine & DZRRT | 3.1–3.102 | 83–184 | +82 | TCM theory (3.9–3.63), channel diagrams, glossary (3.83–3.87), Chuden Ichi additions (3.89–3.101) |
| 4 Anatomy & Physiology | 4.1–4.80 | 185–264 | +184 | Netter plate assignments, worksheets, muscle charts, bony landmarks, physiology |
| 5 Standards of Practice | 5.1–5.22 | 265–286 | +264 | Esoteric principles, Code of Ethics, legal, hygiene, boundaries, client forms |
| 6 AJJF & DZRSI History | 6.1–6.12 | 287–298 | +286 | AJJF and DZRSI founding, Professor Okazaki, bodywork history in China, Japan and the West |

### Chuden Ichi vs carried-over Shoden material

Most of the handbook is reprinted from the earlier Shoden (Module 1) handbook. Its
footers still read "Shoden Program Student Handbook" on 186 of 298 pages. The
Chuden Ichi-specific content is:

- **Section 2.** The intro and goals (2.2–2.3) and the Seifukujitsu arts #1–22 and #50
  (2.49–2.60). Items marked `*` in the 2.2 table of contents are Shoden reprints.
- **Section 3.** The Chuden Ichi additions (3.89–3.101):
  - Five Phases cosmological table
  - Bu and Xie (tonify/sedate)
  - Five Spirits
  - Personality and Elements
  - Life Gate and Premier Fire
  - Pain types
  - Tien Qi, Yuan Qi and Jing
  - Jinshang (three injury stages)
  - Moxibustion
  - Food therapy
- **Section 4.** 4.51–4.80. This includes the Chuden muscle chart, which lists origin,
  insertion and action, and the filled-in bony landmarks list.

When a question is about Chuden Ichi specifically, weight these parts. Treat the
Shoden material as assumed prior knowledge.

### Study guides (what is examinable)

| Exam | Study guide |
| --- | --- |
| Exam rules (catalog) | 1.10–1.11. Kata minimum is 80%. Written exams need an average of at least 75%, with no single exam below 70%. |
| Chuden Ichi kata/Seifukujitsu | 2.2. Assessed through the course; selected arts are graded pass/fail. |
| Asian Medicine | 3.4–3.7, plus the homework at 3.8 |
| Anatomy | 4.54 for Chuden. 4.4 is the Shoden guide. The exam muscle list (4.55–4.61) gives each muscle's Netter plate; the coloring assignments are at 4.53 and the palpable landmarks at 4.64. |
| Standards of Practice | 5.4 |
| History | 6.3 |

The following are marked **not on the exam**:
- Conditions and contraindications (2.9–2.19)
- Skin conditions (2.20–2.31)
- Physiology (4.75 onward)
- Nervous system review (4.72–4.74)
- Lymphatic overview (4.70)

### Pages without usable text

- **Image only:**
  - Channel diagrams, 3.64–3.81
  - Five Phases diagram, 3.38
  - Tongue figure, 3.59
  - Pulse figure, 3.61
  - Skin-condition photos, 2.21–2.31 (captions only)
- **Blank:** 1.14, 2.34, 3.17, 3.88, 4.50.
- **Garbled tables:** Read these from the rendered page image, not the text layer.
  - Chuden muscle chart, 4.55–4.61. Columns interleave and footers split rows.
  - Shoden muscle chart, 4.47–4.49
  - Extraordinary vessel chart, 3.36
  - Nervous system tables, 4.72–4.73
- **Worksheet pages (4.6–4.46, 4.62–4.71):** these are blank fill-in forms. They are
  not an answer key.

## Cross-reference: kata ↔ channels ↔ points

This table ties the kata (2.35–2.47) to the class slides. Use it to answer "what does
this kata step affect" questions.

| Kata | Channel / point (source) |
| --- | --- |
| Back Line 1 (steps 1, 3) | Hua Tuo Jia Ji points (HTJJ), **not** the Urinary Bladder (UB) channel. Sources: 2.35, Mod 2 pt 2 slide 3. Also the "fear/Kidney" treatment zone (Pathogens handout). |
| Back Lines 2–3, hamstrings, gastrocnemius | UB channel medial and lateral, with Shu points (2.35; slide 2) |
| Step 2 / 58 | GB 20 Feng Chi, "Wind Pool". A Long Life point. |
| Step 6 | SI 11 Tian Zong. A Long Life point. |
| Step 24 | KD 1 Yong Quan, "Bubbling Spring". A Long Life point. |
| Step 32 | LI 4 Hegu/Hoku, "Joining Valley". A Long Life point and a "shallows" point (Meridian Theory pt 1). |
| Step 40 | ST 36 Zu San Li, "Leg Three Miles". A Long Life point and a "depths" point. |
| Step 30 / 43 | LI 11 Qu Chi; LV 2 Xing Jian. Named, but not Long Life points. |
| Lateral hip/thigh (steps 16–19) | GB channel over the ITB and TFL (slide 4) |
| Supine medial lower leg (step 41) | Liver and Spleen channels (slide 6) |
| Posterior shoulder, ulnar arm | SI channel (slide 5) |

- **Long Life points:** the 3.8 homework lists four: LI 4, SI 11, ST 36, KD 1. The kata
  also marks GB 20 as one.
- **Pregnancy:** none of the Long Life points are pressed in pregnancy (2.7, 2.33).
- **DZRRT and channels:** DZRRT mainly works the **myofascial (sinew) channels**, which
  run from the digits toward the trunk. The primary channels are reached only at
  points (3.58; slides).

## Conventions

- **Terminology.** Use the handbook's terms. Note a common synonym once when it helps.
  - "Five Phases", not "Five Elements". The handbook explains the change at 3.91.
  - "Myofascial (sinew) channels", "Primary channels", "Zang/Fu"
  - "Bu/Xie" for tonify/sedate
  - "Long Life points"
  - "Universal Precautions"
  - "client", not "patient"
- **Channel abbreviations vary between sources.** Normalize answers to: LU, LI, ST, SP,
  HT, SI, UB, KD, PC, SJ (San Jiao/Triple Burner), GB, LV, Du, Ren. Variants you will
  meet:
  - KD vs K
  - PC vs P
  - SJ vs TB
  - LV vs LR
  - UB vs BL
  - "Hoku" for Hegu
  - "Huato Jiaji" for Hua Tuo Jia Ji
- **Program naming.** "Chuden Ichi" is the current name. "Chuden I" and "Module 2" are
  former names, and "Chuden Ni" is the next level.
- **Source tiers.** Answer from the handbook first. Then use the 2026 class handouts,
  which are instructor elaborations and generally agree with the handbook. Then use the
  user's [class notes](#class-notes), in chat only: they are not a source for the site. Use
  general TCM knowledge last, and **label it as outside the course material**. Exam answers
  should match the handbook's wording and lists, even where standard TCM texts differ.
- **The anatomy text.** *Netter's Anatomy Coloring Book* is the course's assigned anatomy book, so it sits
  with the handbook as a course source. Cite it by plate, for example "Netter plate 3-9".
- **Citing.** Cite every substantive claim with a handbook label, a handout filename,
  or "class notes" with the notes' heading.
  If the corpus doesn't cover something, say so rather than filling the gap.
- **Pain material spans three sources, and they complement each other:**
  - Handbook 3.48–3.49: the Eight Principles pain table
  - Handbook 3.97: six pain types
  - *Types of Pain* handout: the treatment approach for each type

  Merge them when asked about pain, and attribute each part to its source.

## Known errata and inconsistencies in the sources

Report these as written, flag the conflict, and don't silently "fix" them in exam
answers.

### Section 1 (Catalog)
- **Seifukujitsu art ranges conflict.**
  - 1.5 says Chuden Ichi covers #1–26 + #50.
  - 2.51 says #1–22 + #50.
  - The handbook contains #1–22 + #50.
- **Written exam count conflicts.** 1.10–1.11 refer to "five final written exams" but
  then list three.
- **Attendance text is Shoden wording.** It says "150 hours", but Chuden Ichi is 120
  hours (1.12 vs 1.1).
- **Standards of Practice hours conflict.** 5.3 says 10 hours, the Shoden catalog
  (1.6) says 6, and the Chuden catalog (1.7) says 2.

### Section 2 (Applications)
- **Psoriasis.** 2.10 says it may be worked with a cover. 2.24 says do not touch.
- **Pregnancy pressure.** 2.7 says medium to light, 2.17 says "moderate", and 2.33 says
  no deep pressure.
- **Herpes.** 2.15 says it is OK without visible lesions. 2.30 says it may still be
  contagious.

### Section 3 (Asian Medicine)
- **The 3.6 study guide's miscellaneous causes don't match 3.56.** The guide lists diet,
  exercise, breath, sleep and trauma. The page lists diet, overwork, physical activity,
  rest and sleep, trauma, and pestilence; breath appears on neither.
- **Study guide 3.6 lists "Heart" among the emotions.** The chart at 3.55 shows this
  should be **Shock**.
- **Mislabeled figure.** 3.36 "Figure 12: Luo Channel Chart" is actually the
  Extraordinary vessel chart.
- **Luo list mismatch.** The 3.62 list has "Arm Shao **Yin** – Triple Burner"; 3.30 has
  Arm Shao **Yang**.
- **Qiao/Wei mix-up.** The 3.63 list names "Yang/Yin **Wei** Mai – Stepping"; these
  should be **Qiao** Mai (see 3.35).

### Section 4 (Anatomy)
- **Tables of contents and study-guide page references are stale.** For example, the
  study guides say "pages 23–31" and "pages 8–13" for the muscles. Locate content by
  topic, not by the TOC.
- **Shoden and Chuden muscle charts disagree** on several attachments, including the
  rhomboids, splenius, pectoralis minor and serratus posterior inferior. For Chuden
  questions, use the Chuden chart (4.55–4.61) and note the discrepancy.
- **The Chuden chart differs from Netter** on these rows (checked against plates 3-9, 3-10,
  3-17 and 3-18). Each row's `chart` note gives both. The attachments the review deck asks
  follow the chart (serratus posterior superior, splenius capitis, the rhomboids), and the
  actions combine both sources:
  - Serratus posterior superior inserts on ribs 2-5 in the chart, 2-4 in Netter.
  - Splenius capitis arises from C7-T4 in the chart, C7-T3 in Netter.
  - The rhomboids insert on the medial border "from superior angle to spine" in the
    chart. Netter runs major from the level of the spine to the inferior angle.
  - Teres major adducts the arm in the chart; Netter says it extends the arm.
  - Supraspinatus "initiates" abduction in the chart; Netter says it helps deltoid abduct.
  - Pectoralis minor lowers the scapula's lateral edge and protracts it in the chart;
    Netter says it depresses and stabilizes the scapula.
  - Serratus anterior protracts the scapula in the chart; Netter says it rotates the
    scapula upward and pulls it forward.

### Section 6 (History)
- **Dates conflict with standard history.** These are noted from outside knowledge.
  - Taisho is given as "1912–1989"; it was actually 1912–1926.
  - Sakoku overlaps Edo.

### Netter's Anatomy Coloring Book

These were checked against the PDF's text. The site data uses the corrected value and
says what the book prints.

- **2-3.** The abducent nerve is labelled "(IV)". It is cranial nerve VI.
- **2-8, 2-10.** The text says 16 muscles attach to the scapula, but the 2-10 table
  counts 17.
- **2-13.** "Most commonly fractured carpal" sits on the lunate row. It is the scaphoid.
- **2-14.** The "Distal Radiocarpal (pivot) Joint" row describes the distal radio-ulnar
  joint. The radial collateral ligament is run to the scaphoid and triquetrum; it
  attaches to the scaphoid, and the triquetrum is on the ulnar side.
- **2-15.** The sacrococcygeal disc is placed between S5 and "C1". It is Co1.
- **3-22.** Extensor pollicis brevis is said to extend the proximal phalanx at the
  carpometacarpal joint. The proximal phalanx moves at the MCP joint.
- **3-26.** Semitendinosus nerve roots are printed as L2-S2. The other hamstrings, and
  standard anatomy, give L5-S2.
- **3-31.** Abductor hallucis acts at the "metacarpophalangeal" joint; in the foot that
  is the metatarsophalangeal joint. The plantar interossei are said to adduct digits
  2-4, but they attach to and adduct toes 3-5.

These were checked and are **not** errors:

- **3-23.** Lumbricals 3 and 4 arising from the "medial three" flexor digitorum
  profundus tendons. Each lumbrical takes the sides of two neighboring tendons.
- **3-1.** Frontalis given as running from the forehead skin to the epicranial
  aponeurosis. Texts differ on which end they call the origin.

### Spelling variants
These appear as printed in the source:
- "Seigotsu" (usually Seikotsu)
- "Seifukujutsu" (2.3)
- "Sehukujitsu" (2.50)

## Boundaries

- **Copyright.** The handbook is © DZRSI/AJJF and may not be reproduced without written
  consent (1.2).
  - Summarize, paraphrase and quiz from it freely for the user's own study.
  - Never commit, publish or share extracted full text, page images or long verbatim
    passages.
  - Keep extracted text in the session scratchpad or a gitignored `temp/`, not in the
    repository.
  - The name "Danzan Ryu Restorative Therapy" is reserved for DZRSI-approved
    practitioners.
- **Not medical advice.** This is educational material for a bodywork program.
  - Do not diagnose, prescribe, or present TCM or Seifukujitsu claims as established
    medical fact.
  - The Seifukujitsu "Classical Descriptions" (2.51–2.59) include outdated or unsafe
    claims, such as laxatives and gendered causes of illness. The DZRSI keeps them only
    as heritage. Always pair them with the handbook's "Exposition" notes and its
    medical-referral guidance.
  - When a question touches a real client, surface the handbook's contraindications
    (2.9–2.33) and its "when in doubt, check it out" referral rule.
- **Scope of practice.** Graduates may practice on family and friends unless the state
  disallows it (1.6–1.7). Do not imply licensure. Local regulations govern (5.8).
- **Real names.** Quiz and example material may name the historical figures the
  handbook covers. For example clients, case studies and forms, use made-up
  placeholders, never real people.

## License exception: share-alike anatomy models

The BRS standard allows only permissive licenses. For this project the owner approved
one exception, because the site is a free, personal study tool that is never sold.

- **Allowed:** 3D anatomy models under CC BY-SA, namely Z-Anatomy (CC BY-SA 4.0), which
  is built on BodyParts3D. BodyParts3D itself is CC BY 4.0 since its license page was
  updated on 2025-02-27, even though its OBJ file headers still carry the older CC BY-SA
  2.1 Japan notice.
- **Why:** BodyParts3D alone lacks six exam muscles (latissimus dorsi, rectus abdominis,
  internal oblique, transversus abdominis, quadratus lumborum, multifidi) and every knee
  ligament. Z-Anatomy has all of them.
- **Obligations:**
  - Credit both sources on the site.
  - Keep any model files derived from them under CC BY-SA 4.0, and say so where they
    are published.
  - Never sell the site or its models.
- **Still excluded:** the parts of Z-Anatomy under non-commercial licenses: the inner
  ear (CC BY-NC-SA) and the kidney (CC BY-NC). Do not export them. The organ layer takes
  its kidneys, and the organs Z-Anatomy lacks (ureters, urethra, oesophagus, jejunum,
  ileum, cecum, rectum), from BodyParts3D (CC BY 4.0), which shares Z-Anatomy's body. The muscle
  layer takes the wrist's flexor retinaculum from it too.
- **Scope:** this exception covers anatomy model data only. Code dependencies still need
  permissive licenses.
- **Also allowed: Acu361 point data.** The owner extended this exception to
  the point locations and meridian lines of
  [Acu361](https://github.com/Elwyn921/Acu361) (data CC BY-SA 4.0, code MIT),
  which sit on the same Z-Anatomy male body. The same obligations apply: credit
  Acu361 on the site, and keep the point and channel data and the 2D figures
  derived from it under CC BY-SA 4.0. The course text, quiz content and site
  code are not adaptations of it and keep their own terms. The fitted shorts on
  the 2D figures are the garment model from Acu361's explorer, under its MIT code
  license.

## License exception: explainroo's bundled espeak-ng

The site's narrated videos (the intro and the exam series) are made with explainroo 0.6.2
(MIT). Its dependency `phonemizer@1.2.1` is labelled Apache-2.0 but bundles espeak-ng
(GPL-3.0) as WebAssembly, which runs inside explainroo's process. The owner accepted this
risk for these videos.

- **Allowed:** running `explainroo@0.6.2` with `npx` on this computer to make the site's
  videos.
- **Never:** copying explainroo, phonemizer or espeak-ng into `docs/` or any other
  shipped or committed folder, or importing them from site or tool code. The site ships
  only the rendered video, captions and cover.
- **Scope:** a new explainroo version, or any other use of these packages, needs its
  own license review and decision.

## Working tips

- To find a topic, grep the per-page text and map the page back with the offsets above.
  For example:

  ```bash
  for i in $(seq 1 298); do pdftotext -layout -f $i -l $i "source/CHUDEN ICHI-full.pdf" - | grep -q -i "bu and xie" && echo $i; done
  ```

- The handbook's master table of contents (0.2–0.7) is reliable for Sections 1–3, 5
  and 6. It is not reliable for Section 4.
- For quizzes, draw items from the study guides and match their scope. For example,
  the Asian Medicine exam expects you to trace 14 channels including Du and Ren, and to
  reproduce the Sheng/Ko diagram.

## Study site

`docs/` is the Chuden Point Atlas: plain HTML, CSS and JavaScript with no build step and
no dependencies. `.github/workflows/pages.yml` publishes it to GitHub Pages on every push
to `main`. First `tools/site/check.mjs` checks the site and stops the deploy on any problem
(see [Checking the site](#checking-the-site)); then `tools/site/fingerprint.mjs` adds a content version (`?v=<hash>`) to each
local script and stylesheet link in `index.html` and to the two 3D module imports in `figure3d.js`.
Keep those links in their plain form (`<script src="js/...">`, `new URL("viewer3d.js"`):
the script stops the deploy if it can't find them. A new script loaded with `import()`
needs the same treatment in the fingerprint script, or browsers may pair it with stale
cached files after an update.

### Running it locally

The pages load several script files, so serve the folder over HTTP rather than opening
`index.html` directly:

```bash
python3 tools/site/serve.py
```

Then open `http://localhost:8765`. `.claude/launch.json` defines the same server as
`atlas` for the desktop app's preview pane. `tools/site/serve.py` is Python's built-in
file server with byte ranges added, which a video needs to seek; plain
`python3 -m http.server` always sends the whole file, so a video's chapter links start it
from the beginning.

### Checking the site

Run the same check the deploy runs before committing a content change:

```bash
node tools/site/check.mjs docs
```

It loads the site's scripts in Node and fails, saying what to fix, when:

- a study guide term in `tools/site/exam-terms.mjs` has no review card
- a study guide item has no cards, or a card prefix that matches none
- a review card counts towards no study guide item
- a guide or reading page link, or a review card's own link, opens nothing
- a point, kata step or emotion names a point that doesn't exist
- a point's 3D position is missing, or faces away from the figure that shows the point
- a kata step names a point the course doesn't name (one without a course category)
- a point without a course category has course notes, or a course point lacks a course `name`
  or both `where` and `use`
- a written exam can't make a 50-question practice exam
- a quiz muscle view names a muscle or 3D piece that doesn't exist, or an exam muscle can't be shown
- a client case leaves one of the five questions unanswered, or has a point without a course source
- two cards share a key, or a card has an empty answer
- a question card lacks three different wrong answers (`x`), or its right
  answer is far longer or shorter than all of them
- a practice exam never asks one of its cards; give it written wrong answers in
  `docs/js/data/exam-wrong.js`
- a fixed element id is written in two files (every view stays in the page once opened)
- a review card cites no course source, or anything on the site cites the class notes
  (except the approved terms in `FROM_CLASS`)
- a review card without a general badge asks general knowledge: a point's WHO location,
  finding tip, actions or pairings, the muscle guide's text, or a general body term, reading
  group or pathogen approach

When a card covers a term in other words, fix the term's pattern rather than removing it.

### Layout

| Path | Contents |
| --- | --- |
| `docs/index.html` | Page shell, the empty navigation that `app.js` fills, script order |
| `docs/css/style.css` | All styles. Colors are tokens on `:root`, with dark mode overrides |
| `docs/js/data/channels.js` | Channels, their horary times, point categories, and `Atlas.SINEW_GROUPS`, the four sinew channel groups the Atlas's Sinew layer shades |
| `docs/js/data/body-2d.js` | Generated by `tools/anatomy/render_2d.py` from Acu361 (CC BY-SA 4.0): every WHO point's position on both figures (`Atlas.PT2D`) and the channel lines each figure sees (`Atlas.CH2D`) |
| `docs/img/body-front.webp`, `body-back.webp` | The 2D figures: orthographic renders of the Z-Anatomy body in fitted shorts, framed on the 300 × 640 figure (CC BY-SA 4.0) |
| `docs/img/sinew-<group>-<view>.png` | Generated by `tools/anatomy/export_body.py`: each sinew group's area as the front or back figure sees it, a white-on-black mask framed like the figures (CC BY-SA 4.0) |
| `docs/js/data/points-1.js`, `points-2.js` | The points. The field list is documented at the top of `points-1.js`. A WHO point names only its views; its position comes from `body-2d.js` |
| `docs/js/data/kata.js` | The 60 kata steps, the zoom regions, and the three kata back lines |
| `docs/js/data/theory.js` | Five Phases, emotions, pain types, the six external pathogens and how to treat each, channel layers, depth zones |
| `docs/js/data/lenses.js` | Two Lenses content: ground rules, frame shifts, complaints (the Western and Eastern view of each, and the client case that works it out), terms |
| `docs/js/data/arts.js` | The Chuden Ichi Seifukujitsu arts (#1-22, #50): condition, areas, technique in our own words, the handbook's referral advice, and heritage notes |
| `docs/js/data/dzrsi.js` | The DZRSI written exam: Standards of Practice and History sections in our own words, and the DZRSI quiz questions, each with its handbook label. Each section is laid out by the shape of its content, with nothing folded: its groups take the reading pages' shapes (below) |
| `docs/js/data/anatomy-muscles.js` | The 188 chapter 3 muscles: attachments, action, nerve, exam flag, and origin/insertion landmarks for the figure |
| `docs/js/data/anatomy-groups.js` | The muscle groups the exam list names (Handbook 4.55-4.61), plus transversospinalis: members, other names to search by, and location and action summaries |
| `docs/js/data/anatomy-regions.js` | Body region tours, head to foot: each region's muscles by area and layer (surface first), its movements with main movers (Netter plates 3-24 and 3-32 for the limbs) and helpers, course links and cautions; and `Atlas.MUSCLE_GUIDE`, each exam muscle's plain-words setting (where it sits, when you use it), tight-or-weak signs and how to find it (all general anatomy, shown only under Everything), and course links; and `Atlas.REGION_CHECKS`, each region tour's worksheet-style questions (review cards, tested in the study guide) |
| `docs/js/data/anatomy-bones.js` | Figure landmarks, the chapter 2 bones and joints (with the bones the exam leaves out, and the joints a bone card lists beyond those naming it), and plate summaries with their clinical notes |
| `docs/js/data/terms.js` | Body Terms content: positions, directions, planes, movements, glossary (Handbook 4.5-4.7), and course abbreviations (glossary category `abbr`) |
| `docs/js/body.js` | The body figure: the rendered body, channels, points, zoom and pan, and `Atlas.BODY_CREDIT`, the credit every view showing the figure carries |
| `docs/js/app.js` | Routing, the header navigation (`Atlas.NAV`: Home, Learn, Practice, Explore, Videos), the Atlas view, and the point detail panel |
| `docs/js/today.js` | The Home view (`#today`), the front page: a card each for the Review and Flash cards with the last graded session, and a table row per study guide (stacked as cards on a phone) with links to the guide and its quiz, its pages and its videos (`Atlas.VIDEO_SERIES`), then a small card per quiz subject (`Atlas.QUIZ_SUBJECTS`) with its page and its quiz, then a Client cases card beside a Practice exams card with each written exam's last score |
| `docs/js/data/exam-wrong.js` | Written wrong answers for the practice exams, by review card key and fact label, for fact cards whose wrong options can't be borrowed from other cards without the topic or the card's name giving the answer away |
| `docs/js/data/guides.js` | The exam study guides (Handbook 3.4-3.8, 4.54, 2.2-2.3, 5.4, 6.3) as checklist topics in our own words, each with its handbook label, links to the pages and videos that cover it, and the review cards that count towards it |
| `docs/js/guides.js` | The Study guides view: each guide's topics beside a panel with the picked topic's links and review cards with their answers, and a link to the guide's quiz. `Atlas.guideCards` and `Atlas.guideTopics` give the Quizzes a guide's cards and topics |
| `docs/js/data/cases.js` | Client cases: the five questions every case answers (`Atlas.CASE_STEPS`), and the made-up clients, each answer point with its source. Where the course or the story leaves a question open, the answer says so |
| `docs/js/cases.js` | The Client cases view: worked, partly blank and blank |
| `docs/js/data/asian.js` | The Asian Medicine reading pages: Foundations (the 3.4-3.7 study guide topics over 3.9-3.61) and Chuden Ichi additions (3.89-3.101, with the 3.46 topicals). Each section has our-own-words summaries, its handbook label, its video chapter and its questions (review cards `am:<id>`, prefixed by the section id, tested in the study guide). A section can name a figure (`fig`) and a one-line reason to remember it (`why`); a group can show its items as tiles (`show: "tiles"`, the words before the first colon as the heading), as dated rows (`show: "timeline"`, items that start with a year and a colon), as numbered steps (`"steps"`), as a rule or referral callout (`"rule"`, `"refer"`), as a table (`"table"`, with `cols` and rows of cells), side by side with its neighbours (`half: true`), beside its figure (`figWords: true`) or fold away (`fold: true`). Every question card, here and in `organs.js`, `kata-theory.js`, `anatomy-regions.js` and `dzrsi.js`, carries `x`: three wrong answers for the practice exams, clearly wrong by the course and about as long as the right answer |
| `docs/js/data/organs.js` | The Organs and systems reading page (Anatomy): the body systems, the three kinds of muscle, regions, long bones, and the organs the 4.62-4.71 worksheets ask for, in the same shape as `asian.js` (review cards `or:<id>`). Also `Atlas.ORGAN_LIST`, the organs to find on the 3D body: each one's system, its place with the plate or page that gives it, the reading page section that covers it (which links back to it), and its pieces in `organs.glb`; and `Atlas.ORGAN_SYSTEMS`, the name and 3D color of each body system |
| `docs/js/parts3d.js` | `Atlas.partsPanel`, the Anatomy view's Organs and Knee tabs: a list of parts beside the 3D body, the picked part's card, and the hide-the-names self-test, which saves no progress and never puts the answer in the address. `KINDS` says what each tab lists, what its card shows and how its body is drawn; the Knee's stages peel it from the outside in. It uses the figure column and viewer `anatomy.js` hands it |
| `docs/js/data/anatomy-knee.js` | The knee's structures (Handbook 4.54, from Netter plates 2-17 and 2-18): `Atlas.KNEE_PARTS`, each one's attachments, action, pieces in `knee.glb`, the stages it shows in and its best view; `Atlas.KNEE_STAGES`; and `Atlas.KNEE_GROUPS`. The figure is a left knee, and has no posterior meniscofemoral ligament, which the panel says |
| `docs/js/data/kata-theory.js` | The kata in theory reading page (Kata and arts): what the kata works in channel terms, the three back lines, the channels under the kata, pregnancy and the pre-session questions (review cards `kt:<id>`) |
| `docs/js/reading.js` | The four reading page views (`Atlas.READING`: Foundations, Chuden Ichi additions, Organs and systems, The kata in theory), with `Atlas.readingGo`, `Atlas.readingPageOf` and `Atlas.readingSections`. A new reading page needs a data file, an entry in `Atlas.READING`, a view section and a place in `Atlas.NAV` |
| `docs/js/figures.js` | `Atlas.FIGURES`: the labeled diagrams that reading page and DZRSI sections (and their groups) name with `fig`, in Five Phase colors, with labels in the content's own words. `Atlas.groupsHtml` (`app.js`) draws a card's groups: tiles, lists, figures and folds |
| `docs/js/exam.js` | The Practice exams view: `Atlas.WRITTEN_EXAMS` (the three written exams of Handbook 1.11 and the deck exams each draws on), `Atlas.factQuestion` (one fact of a card as multiple choice, which Review uses too), `Atlas.quizQuestions` and `Atlas.examQuestions` (multiple-choice questions from deck cards' facts, with written wrong answers where a card has them, otherwise options borrowed from the card's neighbourhood, `near`, that don't name their own topic and are nearest in shape), `Atlas.Quiz` (the practice exam's multiple-choice screens), and scoring against the pass marks; results are saved through `Atlas.progress` |
| `docs/js/review.js` | Spaced review: `Atlas.progress` (the only reader and writer of saved progress, with export and import), the review deck built from the data files (`Atlas.inDeck`, and `Atlas.deckCard`, a deck card's facts as rows), and the Review view: an endless, shuffled stack that shows no schedule (due, then new, then ahead-of-schedule cards underneath), asked a fact at a time as multiple choice (`Atlas.factQuestion` in `exam.js`) and worded as a question by card kind (`ASK`), and the Flash cards view (`#flash`), the same stream with each part its own flash card, answer on the back, self-marked, leaving out the kata steps (`Atlas.inReview`, which also decides which topics a guide's quiz offers on their own), graded on stopping against `Atlas.PASS_MARKS` (`exam.js`) |
| `docs/js/views.js` | Kata, Body Clock, Five Phases, and Depth views |
| `docs/js/study.js` | The Quizzes view: what to study (`SUBJECTS`, or a study guide), how to be asked (`WAYS`, with Mixed shuffling a subject's ways), Every question once, the score, and the Treatment, clue and action questions. A study guide's questions come from its review cards (`Atlas.quizQuestions`). `Atlas.studyGo` opens a quiz from an address. `Atlas.QUIZ_SUBJECTS` lists the subjects for Home; a new subject in `SUBJECTS` needs `open`, the page its Explore button opens |
| `docs/js/find.js` | The Quizzes on the 3D body, Find it and Name it: `Atlas.FIND`, the muscles, bones, landmarks and organs they ask, and `Atlas.FindBody`, the body that lights the one asked or takes the clicks and judges them. `SHAPES` traces the landmarks that are ridges (iliac crest, spine of the scapula) along the 3D bones: retrace them if the bone models change |
| `docs/js/data/anatomy-views.js` | Hand-written: how the Quizzes show a muscle where its own layer (`anatomy-layers.js`) and side aren't enough: a better side, what else to take off, how close to zoom (`Atlas.MUSCLE_VIEWS`), and the muscles the body can't show clearly (`Atlas.MUSCLES_UNSEEN`). Check them again if the models or layers change |
| `docs/js/dzrsi.js` | The Standards and History view (the DZRSI written exam's two subjects), laid out like the reading pages |
| `docs/js/video.js` | `Atlas.videoPlayer`, the Videos tab's player: the video with captions, its chapter list and the transcript |
| `docs/js/videos.js` | The Videos view: the intro (under Start here) and the episode list beside the player, grouped by exam (`SERIES` sets the order, each video's exam and its summary; `Atlas.VIDEO_SERIES` gives Home each one's exam and length), and the chosen episode in the shared player |
| `docs/js/data/video-<id>.js` | Generated by `tools/video/publish_video.mjs`: one video's title, files, chapters, handbook references and transcript, in `Atlas.VIDEOS` |
| `docs/media/<id>/` | Each video's rendered files, captions and cover, named by version (`five-phases-v1.mp4`) |
| `video/_shared/` | What the videos share: the ink-wash look (`look.json`) and the drawing helpers: `ink.js` (all), `figure.js` (generated by `tools/anatomy/video_figure.py` from the 2D figure and Acu361, CC BY-SA 4.0: the body's outline and each channel whole, in flow order), `trace.js` (channel figures), `signs.js` (pathogen and pain signs), `pull.js` (muscle lines of pull), `cards.js` (text cards and timeline) |
| `video/intro-asian-medicine/` | The intro video's explainroo project: `script.md`, `scenes.js`, `video.json` and the title font |
| `video/<episode>/` | One explainroo project per exam episode (`five-phases`, `zang-fu`, ...), laid out like the intro's |
| `tools/video/sync_shared.mjs` | Copies `video/_shared/*.js` into a project's gitignored `lib/` before a render, and writes the site's channel and point data (`lib/channels.js`) and exam muscles and landmarks (`lib/anatomy.js`) beside them |
| `tools/video/publish_video.mjs` | Copies a render into `docs/media/<id>/` under a new version, re-encoding the video with ffmpeg to stay under GitHub's file limit, and writes `docs/js/data/video-<id>.js` |
| `docs/js/arts.js` | The Seifukujitsu view and `Atlas.artFacts`, the art card the Treatment quiz also shows |
| `docs/js/lenses.js` | The Two Lenses view |
| `docs/js/anatomy.js` | The Anatomy view: muscle explorer with body regions and muscle groups, and bones and joints: a list that switches between the bones and the palpable landmarks, and a bone card in tabs (landmarks, muscles, joints, book); its Organs and Knee tabs are `parts3d.js` (the muscle quiz is a Quizzes mode in `study.js`) |
| `docs/models/` | 3D bones, muscles, joints, attachment surfaces, skin, organs, sinew channel areas and a detailed left knee (CC BY-SA 4.0, see its README), each muscle's card picture in `thumbs/`, and the muscle-to-model map |
| `tools/site/fingerprint.mjs` | Copies `docs/` for publishing and versions its asset links; run by the Pages workflow |
| `tools/site/check.mjs` | The site check the Pages workflow runs before publishing (see [Checking the site](#checking-the-site)) |
| `tools/site/exam-terms.mjs` | Every study guide term and worksheet answer, each with the pattern a review card must match |
| `tools/anatomy/` | Scripts that build the 3D data from the Z-Anatomy file: `export_models.py` and `map_muscles.py` make `docs/models/`, with `added_pieces.py` for the pieces Z-Anatomy lacks or misplaces (the gluteus minimus insertion, the flexor retinaculum); `export_body.py` makes its skin, organs and sinew channel areas (with their 2D masks); `export_knee.py` makes its left knee; `body_frame.py` holds the 2D figure's frame on the body; `render_2d.py` makes the 2D figures and `body-2d.js`; `video_figure.py` makes the videos' body, `video/_shared/figure.js`; `dump_2d.mjs` and `project_2d.py` make `body-3d.js`; `anatomy_3d.py` makes `anatomy-3d.js`; `muscle_thumbs.mjs` renders `docs/models/thumbs/` and `docs/js/data/muscle-thumbs.js` with the site's 3D viewer in headless Chrome, and `term_stills.mjs` the Body Terms stills; both use `stills.mjs` |
| `docs/js/viewer3d.js` | The 3D viewer (an ES module, loaded on demand): muscles, bones, joints, attachments, points and channels |
| `docs/js/figure3d.js` | Loads the viewer, wraps it in the 2D figure's methods (`Atlas.Figure3D`), holds the shared 2D/3D choice, and builds the body layer switches and the Front/Back/Left/Right buttons |
| `docs/js/data/body-3d.js` | Generated 3D positions for the points, channel paths and zoom regions |
| `docs/js/data/anatomy-3d.js` | Generated: where each Anatomy landmark sits on the 3D bones, and which model pieces make up each bone and joint |
| `docs/js/data/anatomy-layers.js` | Hand-written: each muscle's layer (0 surface to 3 deepest) for the Peel slider; the book's order where its groups name layers, general anatomy elsewhere |
| `docs/js/data/muscle-thumbs.js` | Generated by `tools/anatomy/muscle_thumbs.mjs`: `Atlas.MUSCLE_THUMBS`, the muscles that have a card picture |
| `docs/vendor/three-0.186.1/` | three.js 0.186.1 (MIT) with its glTF and Draco loaders, orbit controls, and the Draco decoder (Apache-2.0) |
| `docs/js/search.js` | The header search: builds an index of the pages, points, channels, kata steps, arts, body regions, muscle groups, muscles, bones, organs, the knee's parts, landmarks, joints, the reading page and DZRSI sections, the Five Phases, body terms, video chapters, study guides, the Two Lenses complaints and client cases, and opens a result through `Atlas.go` |
| `docs/vendor/fuse-7.5.0/` | Fuse.js 7.5.0 (Apache-2.0), the basic build, for typo-tolerant name matching in search |
| `docs/js/terms.js` | The Body Terms view: its position, direction, plane and movement cards, and the glossary |
| `docs/js/terms3d.js` | The Body Terms figures (an ES module, loaded on demand by `Atlas.loadTermFigures` in `figure3d.js`). `MOTIONS` poses the skeleton at one joint per movement (moving bones, joint center, range, camera); `BODIES` draws the two starting positions on the skeleton, and each direction pair and plane on the skin model (arrows, labels, glass sheet). Both are keyed by the ids in `data/terms.js`; one WebGL renderer draws every card |
| `docs/img/terms/` | Generated by `tools/anatomy/term_stills.mjs`: each Body Terms figure as a still, shown while the live one loads and where WebGL fails (CC BY-SA 4.0) |
| `docs/js/graph.js` | The connection graph built from the data files: node and link kinds, shortest routes |
| `docs/js/connections.js` | The Connections view: Explore, "How are these connected?" and the Constellation |
| `docs/vendor/d3-force-3.0.0/` | d3-force 3.0.0 and the d3-dispatch, d3-quadtree and d3-timer builds it needs (ISC), loaded when the Constellation opens |

Scripts are classic (not ES modules) and share one global, `window.Atlas`. Load order
in `index.html` matters: data first, then `body.js`, then the views.

A new page needs a `view-<name>` section in `index.html`, its name in `VIEWS`
(`app.js`), and a place in `Atlas.NAV`, which builds both the header menus and Home's
exam cards.

Cards read like a fact sheet: `Atlas.glance(rows, pic)` (`app.js`) lines the exam facts up as
rows, a muted label beside its value, next to one picture of the subject. Mark the card's key
fact as the `lead` row, which is set larger. The rest folds away with `Atlas.fold(key, title,
body)`, which remembers each fold's open state by key. A card collects its sources as
numbered notes with `Atlas.footnotes()` (`cite(ref)` after a sentence, `list()` at the foot)
instead of a source line after every note. A card shows its picture (`Atlas.phaseCycle`,
`Atlas.pointPic`, the muscle's `thumbs/` render) only where the page has no figure of its
own, such as the Connections card, and Review and Flash cards show a point's close-up
(`Atlas.pointPic(p, { close: true })`) with its answer, never with the question.

Link whatever a card names that has a page. `Atlas.linkText(text, self)` (`app.js`) turns a
content string into html with its point codes, kata steps, exam muscles, muscle groups and
channels linked; `Atlas.ptLink` and `Atlas.chLink` link one point or channel. Don't link inside a
question or a fold's title, and in Exam view link only exam muscles, since opening another one
switches the site to Everything.

Review cards are keyed by what they test (`p:LI4`,
`m:<muscle>`, `ph:wood`, `k:<step>`, `art:<n>`, `dz:<question>`, `am:<question>`,
`or:<question>`, `kt:<question>`, `mv:<region>:<movement>`, `rq:<region>-<question>`,
`tm:<term>`, `lm:<landmark>`). Some deck cards have no page card of their own: `ch:<channel>`,
`tx:emo-<phase>`, `tx:pain-<type>` and `tx:path-<pathogen>` (treatments), `bn:<bone group>`, `kn:<topic>` (the knee), `jt:<joint>` (the other major limb joints)
and `cx:<complaint>`. A new kind of card
needs a deck entry in `review.js` too. Progress is read and written only through
`Atlas.progress`, so a later account backend replaces that one object.

On a bone card, look says what a click does: a row with an arrow (`openRow` in `anatomy.js`)
opens its detail right under it, a name with a dotted underline (`inplace`) shows something on
the body without leaving the card, an underlined name (`linkish`) goes to another page, and
plain text does nothing. A muscle's name draws it see-through over the bones
(`showOverBones` in `viewer3d.js`) with its origin red and insertion blue, from the side in its
`v`; a place on the Muscles tab turns to that landmark and shows that muscle's area there.
Neither is a step for the Back button, and the next pick clears it. Don't show plain facts as chips there. The colors beside a landmark's
muscles match their attachment areas on the body (`AREA_COLORS` in `viewer3d.js`); they tell
muscles apart and avoid the Five Phase hues.

Figure controls are switch rows from `Atlas.switchRow` (`app.js`): a swatch, a name, an
optional count and an on/off switch, grouped under small headings. The Atlas puts them in
its left column, Anatomy in a Layers panel over the body; a new figure control should use them.

Labels use `Atlas.badge(kind, text, tip)` (`app.js`), one look per meaning: `exam`,
`course` or `general` (general TCM or anatomy, and approximations). The older `exam-tag`
and `tag-outside` classes share the exam and general looks. Each DZRSI question names
the section that covers it (`sec` in `data/dzrsi.js`): its review card opens that section,
and the section links to the study guide topics its questions count towards; a new
question needs one. The reading pages, the DZRSI page and the region tours are reference:
their questions are tested in the study guide's cards and its quiz.

The exceptions are the 3D viewer, `viewer3d.js`, and the Body Terms figures, `terms3d.js`: ES
modules that `figure3d.js` loads with `import()` the first time a page needs them. The import map in `index.html` points
`three` at the vendored copy. **3D rendering uses three.js only**; upgrade it by
replacing the versioned `docs/vendor/three-<version>/` folder and the import map.
**Graph layout uses d3-force only**; the Constellation loads it on first open.
`search.js` likewise imports Fuse.js on first use; **fuzzy matching uses Fuse.js only**.

The Connections card shows each item's facts through the same functions its home tab
uses: `Atlas.pointParts`, `Atlas.channelMeta` and `Atlas.channelFacts` (`app.js`),
`Atlas.muscleFacts` (`anatomy.js`), and `Atlas.kataFacts`, `Atlas.phaseFacts` and
`Atlas.emotionFacts` (`views.js`). Change a card's facts there, not in either view.
Both webs draw each kind of node with `Atlas.nodeShape` (`graph.js`): shape is the kind of
thing and color is the Five Phase, explained by `Atlas.shapeKey`.

Deep links open one thing in its tab: `#p-<point>`, `#ch-<channel>`, `#kata-<step>`,
`#art-<number>`, `#m-<muscle>`, `#g-<muscle group>`, `#bone-<name>`, `#organ-<organ>`
(`#organ-all` for the Organs tab with none picked), `#knee-<knee part>` (`#knee-all` likewise), `#lm-<landmark>`,
`#joint-<name>`, `#r-<body region>` (`#r-<body region>~<movement>` opens a
movement, and `#r-<body region>~<movement>~<muscle>` a muscle picked in its
tour, with the movement left empty when none is picked),
`#ph-<phase>`, `#dz-<DZRSI section>` (its part, scrolled to the section),
`#tm-<body term card>` (`dir-<id>`, `plane-<id>`, `move-<id>`, `pose-<id>` or `g-<glossary term>`),
`#cx-<Two Lenses complaint>`,
`#v-<video>` (`#v-<video>~<chapter>` cues a chapter; the old `#intro~<chapter>` links open the intro there),
`#sg-<study guide>` (`#sg-<study guide>~<topic>` picks a topic), `#case-<client case>`,
`#quiz-<subject>` (`#quiz-<subject>~<way>`), `#quiz-<study guide>` (`#quiz-<study guide>~<topic>`),
a reading page section (`#am-<section>` on Foundations or Chuden Ichi additions, whichever
holds it, `#or-<section>` and `#kt-<section>`) and `#c-<node>`, a Connections node key such as `p:LI4` (names URL-encoded).
`Atlas.go(view, arg)` builds them; search uses the same calls. Every deliberate pick is a
step for the browser's Back button: record it with `Atlas.setHash(hash)`, which adds a
history entry, and pass `replace` for automatic moves such as kata Play. It saves
the scroll position with the step it leaves, and Back restores it once the view
has rebuilt. Never call
`history.replaceState` or `pushState` directly.

The header carries one Exam | Everything switch for the whole site (on a phone, at the top of
the Learn, Practice and Explore menus). Read the choice with `Atlas.examOnly()` and redraw on
the `scopechange` event; it defaults to Exam. The Atlas, Quizzes, Anatomy, Connections, Body
Terms, reading pages and search follow it; Review, Flash cards, the study guides and the
practice exams never do. Don't add a second switch to a page: say what each state shows there
with `Atlas.scopeNote(exam, everything)`.

On touch screens (`Atlas.coarse`), one finger scrolls the page and two fingers move the
figures: `Atlas.twoFingerGestures` sets this up for the 2D figures and the 3D viewer, and
any new figure should use it. A details panel that sits beside a figure becomes a sheet
that slides up from the bottom on a phone: give it the `sheet` class, start its content
with `Atlas.sheetBar()`, and use `Atlas.bindSheet()` and `Atlas.openSheet()`, as the
Atlas point panel and the Connections card do.

The Atlas offers a 3D/2D toggle and remembers the choice (`Atlas.dim("atlas")`); it
starts in 2D. Anatomy shows only the 3D body, with the muscle's card picture in its place
where WebGL fails. Other body figures (Kata, Body Clock, Five Phases, Study)
are 2D only: each kata step frames one area, which the flat figure shows at once. The Body
Terms figures are 3D (`terms3d.js`) and show no points or channels, only the term itself.

The 2D figures are orthographic renders of the same Z-Anatomy body the 3D viewer shows,
framed on the 300 × 640 figure (`tools/anatomy/body_frame.py`), so a 2D position and a
body position convert exactly. The WHO points and the channel lines come from Acu361.
`docs/models/README.md` says where to download its files into `temp/acu361/` and
`temp/acu361-site/`. **To re-render the figures and their points and lines:**

```bash
blender -b --factory-startup --python tools/anatomy/render_2d.py -- \
  temp/acu361 temp/acu361-site/garment.glb docs
```

Then re-run `tools/anatomy/video_figure.py` (its command is at its top), which the videos draw
their body from.

**When the figures, a point, or a zoom region changes in 2D, regenerate the 3D
positions:**

```bash
node tools/anatomy/dump_2d.mjs > temp/proj/input.json
blender -b --disable-autoexec temp/zanatomy/x/Z-Anatomy/Startup.blend \
  --python tools/anatomy/project_2d.py -- temp/proj/input.json docs/js/data/body-3d.js \
  temp/acu361 temp/proj/check
```

The optional last argument writes front and back check renders; look at them before
committing. WHO points and channel lines take Acu361's positions on its skin, which the
3D viewer shows as its skin layer; the hand-placed extras convert through the figure's
frame onto the same skin.

**When a Body Terms figure or term name changes, or the models do, re-render its stills:**

```bash
node tools/anatomy/term_stills.mjs
```

Joint centers and ranges in `terms3d.js` are placed by eye: look at each end position in the
browser (press its term) before committing.

**When Acu361's skin or the organ list changes, re-export the skin and organ layers** with
the two commands in `tools/anatomy/export_body.py`. **When Acu361's skin or lines, or the
sinew groups, change, re-export the sinew areas** with its third command, and look at both
figures in the Sinew layer: the 2D masks and the 3D areas come from the same run.

**When the knee's parts or cuts change, re-export the knee** with the command in
`tools/anatomy/export_knee.py`.

**When the anatomy landmarks, bones or joints change, regenerate their 3D data:**

```bash
node tools/anatomy/dump_2d.mjs > temp/proj/input.json
blender -b --disable-autoexec temp/zanatomy/x/Z-Anatomy/Startup.blend \
  --python tools/anatomy/anatomy_3d.py -- temp/proj/input.json docs/js/data/anatomy-3d.js
```

Each landmark, bone and joint needs an entry in the script's tables, which map it to
Z-Anatomy's labeled feature or to model pieces (soft tissue such as the iliotibial tract names
its pieces in the muscles layer, which the muscle view colors as the origin or insertion through
`Atlas.tissueAt`); the script stops on a missing entry or
an unknown piece name. Landmarks that use a labeled feature sit where the model puts
it, not where the 2D figure does.

### Videos

The Videos tab plays narrated videos made with explainroo, one project per
video in `video/`. The README gives the commands to re-render and publish one, and what a
new episode needs on the site.

- **Narration.** `script.md` follows explainroo's writing rules (`npx --yes
  explainroo@0.6.2 docs writing`). Every scene carries a `> Handbook ...` note, which the
  voice skips and `publish_video.mjs` turns into the transcript's references. The site's
  content rules below apply to the narration too: our own words, handbook terms, and no
  claims as medical fact. A channel video draws the whole route but says only what the course
  gives; the landmark-by-landmark route is general TCM and stays out of the narration.
- **Pronunciation.** Pinyin terms carry spoken spellings, such as `{Qi|chee}`. The
  speech check that `voice` and `check` run uses a small Whisper model that mishears
  correct pinyin (it hears "chee" as "she"), so confirm a flagged word by transcribing
  the scene's `build/voice/<scene>.wav` with a larger Whisper model before changing its
  spelling. Words known to be said right are listed under `heard` in `video.json`.
- **Publishing.** Never overwrite a published `<id>-vN` file (the publisher refuses):
  GitHub Pages caches media, so a re-render goes out as the next version, and the old
  files are then deleted.
- **Shared kit.** Every video uses `video/_shared/look.json` through its `theme` setting and
  imports the drawing helpers from `./lib/ink.js`. explainroo serves only files inside the
  project folder (an import from `../` or a symlink fails), so run
  `tools/video/sync_shared.mjs` before rendering, and edit helpers in `video/_shared/`,
  never in a `lib/` copy. A change to a shared helper can change every video: re-render
  their stills and compare before publishing. `video/_shared/figure.js` is stamped with hashes
  of the 2D figure and points it was made from, and `sync_shared.mjs` stops when they have
  changed: re-run `tools/anatomy/video_figure.py`, then look over every video's stills, because
  hand-placed marks don't move with the body. Fonts must sit in each project's `assets/`.
- **Not committed:** `build/`, `out/` and `lib/` in each project, which explainroo and the
  sync script regenerate.

### Content rules for the site

The site will be public, so these rules apply to everything added to it:

- **Sources.** The site's course sources are the handbook, the 2026 class slides and
  handouts, and Netter. The class notes are not one: use them in chat, never as a site ref.
  The owner approved three exceptions, all glossary abbreviations taught in class: DSS, OATS
  and QOSP. They say so in their `src`, stay out of the review deck, and are listed in
  `FROM_CLASS` in `check.mjs`; adding another needs the owner's approval.
- **General knowledge is Everything only.** Anything no course source says is general
  knowledge. Show it only under the Everything switch, labelled general TCM or general
  anatomy, and keep it out of the review deck, the study guides and the practice exams.
  The one exception is a worksheet question the course asks but never answers, such as
  the diaphragm openings (4.66) and the head and neck pulse points (4.69): its card stays,
  with `gen` set so Review badges it general.
- **Course facts.** Anything from the course goes in a point's `course` list or a
  view's text, written in your own words and carrying a `ref`. A ref is a handbook label,
  a slide, a handout name or a Netter plate. Never paste handbook text.
- **Seifukujitsu arts.** Summarize each art's technique in your own words and leave out
  the classical descriptions' outdated advice (laxatives, lists of causes, "don't ease
  off"); say in a `heritage` note that the classical text has it. Always carry the
  handbook's Exposition as the art's `refer`.
- **General TCM.** Facts from general TCM knowledge go in `fx`, which the UI labels
  "general TCM". Do not put them in `course`.
- **General anatomy.** A muscle guide's `does`, `find` and `tight` text comes from general
  anatomy, not the course: the card shows it only under Everything, labelled. Keep course
  links in its `course` list, each with a `ref`, saying only what the cited page says.
- **Point positions.** A WHO point takes its position from Acu361 (`body-2d.js`); give
  it only the view or views it is drawn on (`v`, `also`), and pick views that see it
  (the third number in its `Atlas.PT2D` entry is 1). A point outside the WHO set gives
  `dx` from the midline plus `y` on the 300 × 640 figure; check it against its
  neighbours in the browser, then regenerate the 3D positions. Keep it off the eyes: the skin
  is open there, and `project_2d.py` stops if a position passes through an opening.
- **Which points are course points.** Give a point a course category (`kata`, `handout`,
  `handbook`, `longlife`) and a `course` note only when a course source names that point. Where
  the course names points only as a set, as with the back Shu points, one marker point stands for
  the set (`SHU`, like `HTJJ`) and the individual points stay general TCM. A kata step lists only
  the points and channels its handbook page names (a named point's channel counts); don't map a
  kata area onto classical points or channels the handbook doesn't name there.
- **What a course point shows.** Its `name` is the one a course source prints, and its `where`
  is where the course puts it, in the course's terms; a point the course doesn't locate gives
  `use` instead. Review asks only these. The pinyin, characters and English name, the WHO
  location (`loc`), finding tips, traditional actions (`fx`) and classical pairings (`combos`)
  are general TCM: the point card shows them only under Everything, labelled.
- **Channel lines.** They are Acu361's, in the order of the point numbers, which is the
  direction of primary Qi flow. Set `sinewReverse` when the sinew flow runs the other way.
- **Validate references.** After a data change, run `node tools/site/check.mjs docs`. It
  checks that every `rel`, `combos.w`, kata `pts` entry and emotion point names an
  existing point, along with the study guide coverage and links.
- **No source files on the site.** Keep `source/` out of the published site.
