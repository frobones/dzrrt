#!/usr/bin/env python3
"""Merge the readers' notes into one data file for the review page, and check it.

Usage: merge.py WORKDIR REPO OUTDIR --title TITLE --subtitle SUBTITLE

Reads WORKDIR/notes*.json, WORKDIR/speakers.json (from split.py), WORKDIR/digest.json
(the one-page summary, once the curator has written it; see SKILL.md), and the
site data under REPO/docs. Writes OUTDIR/data.json and OUTDIR/index.html (from
the skill's page template), then reports, and exits non-zero
if any check fails:
  - a reader file that does not parse or lacks segments
  - a quiz item whose answer index is out of range
  - any word of a speaker label (a person's name) in the notes
  - sentences with gendered pronouns, which the curator rewrites (they/the instructor)
Art labels like "#9 Headache" are normalized to the site's "#9 Zutsu (Headache)".
"""
import argparse
import html
import json
import re
import subprocess
import sys
from pathlib import Path

PRONOUN = re.compile(r"\b(She|she|her|Her|He|he|his|His|him|herself|himself)\b")
NODE = """
global.window=global; window.Atlas={};
for (const f of process.argv.slice(1)) require(f);
console.log(JSON.stringify({points:Object.keys(Atlas.POINTS||{}),
  arts:(Atlas.ARTS||[]).map(a=>({n:a.n,label:`#${a.n} ${a.jp} (${a.en})`}))}));
"""


def site_data(repo: Path) -> dict:
    files = [str(repo.resolve() / "docs/js/data" / f) for f in ("points-1.js", "points-2.js", "arts.js")]
    out = subprocess.run(["node", "-e", NODE, *files], capture_output=True, text=True, timeout=60, check=True)
    return json.loads(out.stdout)


def strings(x):
    if isinstance(x, str):
        yield x
    elif isinstance(x, list):
        for i in x:
            yield from strings(i)
    elif isinstance(x, dict):
        for v in x.values():
            yield from strings(v)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("workdir", type=Path)
    ap.add_argument("repo", type=Path)
    ap.add_argument("out", type=Path)
    ap.add_argument("--title", required=True)
    ap.add_argument("--subtitle", required=True)
    a = ap.parse_args()
    problems = []
    segs, gloss, cards, quiz, unc = [], {}, [], [], []
    files = sorted(a.workdir.glob("notes*.json"), key=lambda p: int(re.sub(r"\D", "", p.stem) or 0))
    if not files:
        sys.exit("No notes*.json files in " + str(a.workdir))
    for f in files:
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            problems.append(f"{f.name} does not parse: {e}")
            continue
        if not d.get("segments"):
            problems.append(f"{f.name} has no segments")
        for s in d.get("segments", []):
            segs.append(s)
        for g in d.get("glossary", []):
            gloss.setdefault(g["term"].strip().lower(), g)
        cards += d.get("flashcards", [])
        quiz += d.get("quiz", [])
        unc += d.get("uncertain", [])
    segs.sort(key=lambda s: s["start"])
    for q in quiz:
        if not (len(q.get("choices", [])) >= 2 and 0 <= q.get("answer", -1) < len(q["choices"])):
            problems.append("quiz answer out of range: " + q.get("q", "")[:60])

    site = site_data(a.repo)
    art_by_n = {x["n"]: x["label"] for x in site["arts"]}
    for s in segs:
        fixed = []
        for art in s.get("arts", []):
            m = re.match(r"#(\d+)", art)
            fixed.append(art_by_n.get(int(m.group(1)), art) if m else art)
        s["arts"] = list(dict.fromkeys(fixed))
    wanted = {p for s in segs for p in s.get("points", [])}
    site_points = sorted({p.replace(" ", "") for p in wanted} & set(site["points"]))

    digest_path = a.workdir / "digest.json"
    digest = json.loads(digest_path.read_text(encoding="utf-8")) if digest_path.exists() else None
    if digest is not None:
        seg_ids = {"s" + s["start"].replace(":", "") for s in segs}
        for key in ("headline", "themes", "remember", "cautions"):
            if not digest.get(key):
                problems.append(f"digest.json lacks {key}")
        for t in digest.get("themes", []):
            if t.get("seg") not in seg_ids:
                problems.append(f"digest theme '{t.get('title')}' links to no segment: {t.get('seg')}")

    data = {
        "meta": {"title": a.title, "subtitle": a.subtitle},
        "digest": digest,
        "segments": segs,
        "glossary": sorted(gloss.values(), key=lambda g: g["term"].lower()),
        "flashcards": cards,
        "quiz": quiz,
        "uncertain": unc,
        "sitePoints": site_points,
    }

    speakers = json.loads((a.workdir / "speakers.json").read_text(encoding="utf-8"))
    name_words = {w for sp in speakers for w in re.findall(r"[A-Za-z][a-z]{2,}", sp)}
    text = list(strings(data))
    for w in sorted(name_words):
        hits = [t for t in text if re.search(r"\b" + re.escape(w) + r"\b", t)]
        if hits:
            problems.append(f"speaker name '{w}' appears {len(hits)} times, e.g.: {hits[0][:80]}")
    pron = sorted({sent for t in text for sent in re.split(r"(?<=[.;!?])\s+", t) if PRONOUN.search(sent)})

    a.out.mkdir(parents=True, exist_ok=True)
    (a.out / "data.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    page = (Path(__file__).resolve().parent.parent / "assets/index.html").read_text(encoding="utf-8")
    page = page.replace("__TITLE__", html.escape(a.title)).replace("__SUBTITLE__", html.escape(a.subtitle))
    (a.out / "index.html").write_text(page, encoding="utf-8")
    kinds = {}
    for s in segs:
        kinds[s["kind"]] = kinds.get(s["kind"], 0) + 1
    print(f"{len(segs)} segments {kinds}; {len(gloss)} terms, {len(cards)} cards, {len(quiz)} quiz, {len(unc)} uncertain")
    print("site points:", " ".join(site_points))
    if digest is None:
        print("\nNo digest.json yet: the Summary tab stays hidden until you write one.")
    if pron:
        print(f"\n{len(pron)} sentences use gendered pronouns; rewrite them:")
        for p in pron:
            print(" -", p)
    if problems:
        print("\nPROBLEMS:")
        for p in problems:
            print(" -", p)
        sys.exit(1)
    if pron:
        sys.exit(2)


if __name__ == "__main__":
    main()
