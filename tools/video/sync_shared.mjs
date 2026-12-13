#!/usr/bin/env node
/**
 * Copy the shared drawing helpers (video/_shared/*.js) into a video project's lib/ folder.
 *
 * explainroo serves only the files inside a project folder (an import from ../ or a symlink
 * fails), so each project imports its own copy. Run this before `voice`, `check` or
 * `render`; lib/ is gitignored, and video/_shared/ stays the one place to edit.
 *
 * Usage: node tools/video/sync_shared.mjs <project dir>
 *   e.g. node tools/video/sync_shared.mjs video/five-phases
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const project = process.argv[2];
if (!project || !existsSync(join(project, "video.json"))) {
  console.error("Usage: node tools/video/sync_shared.mjs <project dir with a video.json>");
  process.exit(2);
}
const shared = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "video", "_shared");
const lib = join(project, "lib");
mkdirSync(lib, { recursive: true });
const files = readdirSync(shared).filter((f) => f.endsWith(".js"));
for (const f of files) copyFileSync(join(shared, f), join(lib, f));
console.log(`Copied ${files.join(", ")} into ${lib}`);
