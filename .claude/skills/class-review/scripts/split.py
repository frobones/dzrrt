#!/usr/bin/env python3
"""Split a Zoom caption transcript into parts for parallel readers.

Usage: split.py TRANSCRIPT OUTDIR [--target-bytes N]

Lines look like "[HH:MM:SS] Speaker: text". Parts are cut at line boundaries,
about --target-bytes each (default 90000, which a reader can take in a few
reads). Writes OUTDIR/partN.txt and prints one line per part: "N HH:MM-HH:MM bytes".
Also prints the speaker labels seen, so the merge step can check for names.
"""
import argparse
import json
import re
import sys
from pathlib import Path

LINE = re.compile(r"^\[(\d\d):(\d\d):\d\d\] ([^:]+): ")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("transcript", type=Path)
    ap.add_argument("outdir", type=Path)
    ap.add_argument("--target-bytes", type=int, default=90000)
    a = ap.parse_args()
    lines = a.transcript.read_text(encoding="utf-8").splitlines(keepends=True)
    if not lines:
        sys.exit("The transcript is empty.")
    a.outdir.mkdir(parents=True, exist_ok=True)
    parts, cur, size = [], [], 0
    for ln in lines:
        cur.append(ln)
        size += len(ln.encode())
        if size >= a.target_bytes:
            parts.append(cur)
            cur, size = [], 0
    if cur:
        if parts and size < a.target_bytes // 3:
            parts[-1].extend(cur)
        else:
            parts.append(cur)
    speakers = set()
    for i, p in enumerate(parts, 1):
        (a.outdir / f"part{i}.txt").write_text("".join(p), encoding="utf-8")
        times = [m.group(1) + ":" + m.group(2) for m in map(LINE.match, p) if m]
        speakers.update(m.group(3).strip() for m in map(LINE.match, p) if m)
        span = f"{times[0]}-{times[-1]}" if times else "?"
        print(i, span, sum(len(x.encode()) for x in p))
    (a.outdir / "speakers.json").write_text(json.dumps(sorted(speakers)), encoding="utf-8")
    print("speakers:", ", ".join(sorted(speakers)))


if __name__ == "__main__":
    main()
