#!/usr/bin/env node
/**
 * Make docs/img/terms/<name>.webp: each Body Terms figure as a still picture, shown while the
 * live figure loads and where the browser has no WebGL. Names are pose-<id>, dir-<id>, plane-<id> and
 * move-<id>, with the ids in docs/js/data/terms.js.
 *
 * stills.mjs opens tools/anatomy/term_stills.html in headless Chrome and saves what it
 * renders. Re-run it when a figure in docs/js/terms3d.js, a term's name or the models change.
 *
 *   node tools/anatomy/term_stills.mjs
 */
import { join } from "node:path";
import { DOCS, renderStills } from "./stills.mjs";

const OUT = join(DOCS, "img", "terms");
console.log(`Saved ${await renderStills({ page: "term_stills.html", out: OUT })} pictures to ${OUT}`);
