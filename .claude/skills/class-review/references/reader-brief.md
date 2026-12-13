# Brief: curate one part of a bodywork class transcript

You are reading one part of a full-day class (Zoom live captions) from the DZRSI Chuden Ichi
program (Danzan Ryu Restorative Therapy, a bodywork program that uses Traditional Chinese
Medicine theory). The notes you write become an interactive study page that the student uses
to review the class.

## Input
Your part file is named in your task. Lines look like `[HH:MM:SS] Speaker: text`. Read the
whole file (use Read with offset/limit; caption lines are long, so read about 60 lines at a time).

Context you can consult (read-only) to identify things correctly:
- <REPO>/docs/js/data/arts.js: the Seifukujitsu arts (#1-22, #50), with names and conditions
- <REPO>/docs/js/data/kata.js: the 60 kata steps
- <REPO>/AGENTS.md: terminology and abbreviation rules

## Rules
- Speakers: some caption labels are in-room phone accounts, not single people (your task
  names them, from the day's notes.md); anyone in the room may be speaking. Call the teacher
  "the instructor" and others "a student", and refer to anyone as "they", never "he" or "she".
  Never put any person's name in your notes except historical figures (such as Professor
  Okazaki).
- Captions mishear words. Fix obvious ones from context (e.g. "she"/"chee" for Qi, "Seifuku
  jitsu"), and list anything you could not resolve under "uncertain". Zoom sometimes repeats a
  caption with small changes; treat near-duplicates as one.
- Paraphrase in your own words. At most 2 short verbatim quotes per segment, each under 15 words.
- Only include what was actually said in this part. Do not add outside knowledge, except to
  name a point or art correctly. Present TCM and technique claims as what the class teaches,
  not medical fact. Keep any contraindication or "refer out" advice the instructor gives.
- Use the handbook's terms: Five Phases, myofascial (sinew) channels, Bu/Xie, Long Life
  points, client (not patient). Point abbreviations: LU, LI, ST, SP, HT, SI, UB, KD, PC, SJ,
  GB, LV, Du, Ren (e.g. "LI 4").
- Skip small talk, logistics and breaks except to mark them as a segment of kind "break" or
  "admin" with a one-line summary.

## Output
Write valid JSON to the output path named in your task, then check it parses with
`python3 -c "import json,sys; json.load(open(sys.argv[1]))" <path>`. Shape:

{
  "part": 1,
  "span": "HH:MM-HH:MM",
  "segments": [
    {
      "start": "10:19", "end": "10:41",
      "title": "short topic title",
      "kind": "lecture | demo | practice | qa | review | break | admin",
      "summary": "2-4 sentences",
      "keyPoints": ["..."],
      "techniques": [{"name": "", "purpose": "", "steps": ["..."], "cautions": ["..."]}],
      "theory": [{"term": "", "explanation": ""}],
      "points": ["LI 4"],
      "arts": ["#7 Insomnia"],
      "kata": [32],
      "qa": [{"q": "", "a": ""}],
      "pearls": ["memorable advice, paraphrased"],
      "examHints": ["anything flagged as on the exam, graded, or important to know"],
      "quotes": [{"time": "10:22", "text": "short verbatim"}]
    }
  ],
  "glossary": [{"term": "", "def": ""}],
  "flashcards": [{"front": "", "back": "", "time": "HH:MM"}],
  "quiz": [{"q": "", "choices": ["", "", "", ""], "answer": 0, "why": "", "time": "HH:MM"}],
  "uncertain": ["..."]
}

Aim for segments of roughly 5-25 minutes, split where the topic changes. Write 8-15
flashcards and 5-10 quiz questions drawn only from this part, with answers stated in the
class. Empty arrays are fine where a field does not apply.

When done, reply with three lines: the time span, the main topics, and the output path.
