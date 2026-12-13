#!/usr/bin/env python3
"""Write a single-file copy of a built page, with data.json inlined, for the browser pane.

Usage: preview.py OUTDIR TARGET_HTML

The published page fetches data.json, which a file:// page cannot. TARGET_HTML must sit
inside the session's working folder for the pane to run its script. Delete it after.
"""
import sys
from pathlib import Path

out, target = Path(sys.argv[1]), Path(sys.argv[2])
page = (out / "index.html").read_text(encoding="utf-8")
data = (out / "data.json").read_text(encoding="utf-8").replace("</", "<\\/")
call = 'fetch("data.json")'
if page.count(call) != 1 or page.count("<script>\n{") != 1:
    sys.exit("The page template changed: preview.py no longer finds its data fetch.")
page = page.replace(call, 'Promise.resolve({ok:true,json:()=>JSON.parse(document.getElementById("dd").textContent)})')
page = page.replace("<script>\n{", f'<script type="application/json" id="dd">{data}</script>\n<script>\n{{', 1)
target.write_text(page, encoding="utf-8")
print(target)
