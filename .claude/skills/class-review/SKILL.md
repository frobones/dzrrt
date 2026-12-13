---
name: class-review
description: Turn a class transcript (a Zoom caption file under transcripts/) into an interactive review page published as a private claude.ai artifact, with a timeline of the day, technique steps, flashcards, a quiz, a glossary and links into the Chuden Point Atlas. Use whenever the user points at a transcript or a class day and wants it curated, summarized for review, turned into study notes, flashcards or a quiz, or "made digestible", even if they don't say "artifact" or "page".
---

# Class review page from a transcript

A full class day of captions is several hundred kilobytes: too much for one reader, and
mostly room chatter. The work splits into parallel readers that each turn one slice into
structured notes, a merge step that checks them, and one page that presents them.

## Inputs

- The transcript, e.g. `transcripts/2026-12-12/zoom-1019.txt`. Lines are
  `[HH:MM:SS] Speaker: text`.
- That day's `notes.md` beside it, if any. It says which speaker labels are in-room phone
  accounts (anyone in the room may be talking) and other quirks. Read it first.

Transcripts are private: they hold classmates' words and names and are gitignored. The page
carries paraphrased notes only, never the transcript or anyone's name.

## Steps

Work in a scratch folder, `WORK`, inside the session scratchpad (or `temp/`).

1. **Split.** `python3 .claude/skills/class-review/scripts/split.py <transcript> WORK`
   prints each part's time span and the speaker labels (saved to `WORK/speakers.json` for
   the name check). The default of about 90 KB per part gives 6 to 9 parts for a full day.

2. **Read in parallel.** Start one background subagent per part (general-purpose; Sonnet
   is enough), all in one message. Each prompt:

   > Follow the brief at `<skill>/references/reader-brief.md` exactly, with `<REPO>` meaning
   > `<repo root>`. The in-room phone accounts are: `<labels from notes.md>`. Your part is
   > part N: input `WORK/partN.txt`, output `WORK/notesN.json` (set "part": N). Do not edit
   > any other file.

   The brief holds the note schema and the rules: paraphrase, two short quotes at most per
   segment, handbook terms, no names, "they" for everyone, class teaching rather than medical
   fact, and an `uncertain` list for what the captions garbled. Tell the user in a line as
   each part lands; there is nothing else to do until they are all in.

3. **Merge and check.**
   `python3 .claude/skills/class-review/scripts/merge.py WORK <repo root> temp/class-review-<date> --title "Class review, <day> <month>" --subtitle "Chuden Ichi, <start> to <end>, curated from the Zoom captions. Tap a block to open that part of the day."`
   It writes `data.json` and `index.html` and checks every quiz answer, every speaker-name
   word and every gendered pronoun. Exit 1 means a real problem: fix the reader's file (or
   rerun that reader) and merge again. Exit 2 means only pronouns remain: rewrite each listed
   sentence in `WORK/notes*.json` ("the instructor", "the client", "they"), then merge again
   until it exits 0. Edit the notes rather than `data.json`, so a rerun keeps the fix.

4. **Write the one-page summary.** The full notes are a lot to take in, so the page opens
   on a Summary tab. Read the merged `data.json` condensed (each teaching segment's
   title, summary, exam hints and technique cautions) and write `WORK/digest.json`:

   ```json
   {"headline": "one sentence on what the day was about",
    "themes": [{"title": "", "when": "10:19–10:51", "seg": "s1019", "items": ["..."]}],
    "remember": ["..."], "cautions": ["..."]}
   ```

   Group the day into five to seven themes in time order, each with two to five short
   items in plain words. `seg` is the theme's first segment (`s` plus its start time
   without the colon). `remember` holds the exam hints and key ideas (about six);
   `cautions` holds the safety and referral points (about eight). Use only what the notes
   say. Then rerun the merge, which adds the summary and checks its links.

5. **Spot-check content.** Open two or three segments in `data.json` and read them: a
   technique demo and a Q&A. Check that the points and arts named are right for what was
   taught and that nothing reads as medical advice.

6. **Look at the page.** The browser pane is usually not signed in to claude.ai, so test
   a local copy: `python3 .claude/skills/class-review/scripts/preview.py <outdir>
   temp/class-review-preview.html` inlines the data. Open it in the browser pane
   (`file://` URL) and check the Summary tab, the day bar, opening a segment from it, search, a flashcard
   flip and a quiz answer. Delete the copy afterwards.

7. **Publish.** Read the artifacts guide (`pages` topic) if this session has not. Publish
   `index.html` and `data.json` together with `publish_files`, title as in step 3, icon
   `notes`. It starts private to the user. Give them the link, and say what the captions
   lost (the `uncertain` list's main gaps).

## What the page does

`assets/index.html` is the template; `merge.py` fills in the title and subtitle. It shows:

- a Summary tab, shown first: the headline, the themes with links into the timeline,
  Remember and Be careful lists, and the points and arts covered;
- a day bar, each segment a block colored by kind (lecture, demo, practice, Q&A, review,
  break, admin) and placed by its clock time;
- the timeline: summary, flagged-as-important hints, key points, technique steps with
  cautions, theory, class Q&A, pearls and quotes, with search, kind filters and "Reviewed"
  ticks saved in the browser;
- Techniques, Flashcards (flip, got it / again, missed-only), Quiz (score, retry missed),
  Glossary, and an index of points, arts and kata steps;
- links into the study site (`#p-<point>` for points the site has, `#art-<n>`,
  `#kata-<n>`), and a "What the captions lost" list.

Change the template, not a published copy, so the next day's page gets the change.

## Notes

- Captions repeat a line with small changes; the readers treat near-duplicates as one.
- If a part's report says most of it was chatter, a thin set of notes for that part is
  correct; don't pad it.
- Ticks are saved per page title, so give each day its own title.
