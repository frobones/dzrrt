#!/usr/bin/env node
/**
 * Copy the site to a publish folder and give every local script and stylesheet link a
 * version taken from the file's contents (js/app.js?v=3f2a1b9c), so a browser never pairs a
 * new page with an old cached script. GitHub Pages caches every file for ten minutes and
 * its headers can't be changed, so a changed link is the only way to make browsers refetch.
 *
 * The 3D viewer and the Body Terms figures are loaded by figure3d.js with import(), so those links
 * are versioned first and figure3d.js is hashed after the change. Vendor libraries sit in folders named by their
 * version and are left alone.
 *
 * Usage: node tools/site/fingerprint.mjs <site dir> <publish dir>
 */
import { createHash } from "node:crypto";
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [src, out] = process.argv.slice(2);
if (!src || !out) {
  console.error("Usage: node tools/site/fingerprint.mjs <site dir> <publish dir>");
  process.exit(2);
}

rmSync(out, { recursive: true, force: true });
cpSync(src, out, { recursive: true });

const version = (rel) => createHash("sha256").update(readFileSync(join(out, rel))).digest("hex").slice(0, 10);

/** Replace a literal that must appear exactly once in a file; anything else means the code moved. */
function rewrite(rel, from, to) {
  const path = join(out, rel), text = readFileSync(path, "utf8");
  const count = text.split(from).length - 1;
  if (count !== 1) throw new Error(`${rel}: expected ${JSON.stringify(from)} once, found it ${count} times`);
  writeFileSync(path, text.replace(from, to));
}

for (const module of ["viewer3d.js", "terms3d.js"]) {
  rewrite("js/figure3d.js", `new URL("${module}"`, `new URL("${module}?v=${version("js/" + module)}"`);
}

const page = join(out, "index.html");
let html = readFileSync(page, "utf8");
let stamped = 0;
html = html.replace(/(<script src="|<link rel="stylesheet" href=")((?:js|css)\/[^"?]+)(")/g, (_, open, rel, close) => {
  stamped++;
  return `${open}${rel}?v=${version(rel)}${close}`;
});
if (stamped === 0) throw new Error("index.html: no local scripts or stylesheets found to version");
writeFileSync(page, html);
console.log(`Versioned ${stamped} links in index.html and the 3D module imports.`);
