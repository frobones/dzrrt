#!/usr/bin/env node
/**
 * Publish a rendered explainroo video to the study site.
 *
 * Copies the render's captions and cover into docs/media/<id>/ under a versioned name
 * (<id>-v1.vtt), because GitHub Pages caches media and a new name is the only way to make
 * browsers fetch a re-render. The video is re-encoded on the way with ffmpeg (H.264 at CRF 28,
 * AAC at 96 kbps, fast start): explainroo's final is about 100 MB, over GitHub's file limit,
 * and its sound alone is 192 kbps. These mostly still ink drawings and a narrated voice lose
 * nothing noticeable at about a sixth of that. A published version is
 * never overwritten: publish a re-render as the next version.
 *
 * Then writes docs/js/data/video-<id>.js: the title, each chapter's start time, title,
 * handbook references (from the script's "> Handbook ..." notes) and transcript (from the
 * render's timeline, which holds the written words, not the spoken spellings).
 *
 * Usage: node tools/video/publish_video.mjs <project dir> <render base> <id> <version> [--data-only]
 *   e.g. node tools/video/publish_video.mjs video/five-phases out/final five-phases v1
 * --data-only rewrites the data file for media that is already published.
 */
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const dataOnly = args.includes("--data-only");
const [project, base, id, version] = args.filter((a) => a !== "--data-only");
if (!project || !base || !/^[a-z0-9-]+$/.test(id || "") || !/^v\d+$/.test(version || "")) {
  console.error("Usage: node tools/video/publish_video.mjs <project dir> <render base> <id like five-phases> <version like v1> [--data-only]");
  process.exit(2);
}

const SITE = "docs";
const MEDIA = `media/${id}`;
/** GitHub refuses files over 100 MB; stay clear of it. */
const MAX_BYTES = 95 * 1024 * 1024;
const files = { mp4: `${base}.mp4`, vtt: `${base}.vtt`, jpg: `${base}.cover.jpg` };
const published = Object.fromEntries(Object.keys(files).map((ext) => [ext, `${MEDIA}/${id}-${version}.${ext}`]));

if (dataOnly) {
  for (const name of Object.values(published)) {
    if (!existsSync(join(SITE, name))) throw new Error(`${join(SITE, name)} is not published, so --data-only has nothing to describe`);
  }
} else {
  for (const rel of Object.values(files)) {
    if (!existsSync(join(project, rel))) throw new Error(`${join(project, rel)} is missing: render the video first`);
  }
  for (const name of Object.values(published)) {
    if (existsSync(join(SITE, name))) throw new Error(`${join(SITE, name)} is already published: publish this render as the next version`);
  }
  mkdirSync(join(SITE, MEDIA), { recursive: true });
  for (const [ext, rel] of Object.entries(files)) {
    if (ext === "mp4") encode(join(project, rel), join(SITE, published[ext]));
    else copyFileSync(join(project, rel), join(SITE, published[ext]));
  }
}

/** Re-encode the video for the web, and stop if the result is still too big to commit. */
function encode(from, to) {
  const ff = ["-v", "error", "-i", from, "-c:v", "libx264", "-preset", "slow", "-crf", "28", "-tune", "animation",
    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", to];
  const run = spawnSync("ffmpeg", ff, { stdio: "inherit", timeout: 30 * 60 * 1000 });
  if (run.error) throw new Error(`ffmpeg could not run: ${run.error.message}`);
  if (run.status !== 0) throw new Error(`ffmpeg failed with exit code ${run.status}`);
  const size = statSync(to).size;
  if (size > MAX_BYTES) throw new Error(`${to} is ${(size / 1048576).toFixed(1)} MB, over the ${MAX_BYTES / 1048576} MB limit: raise the CRF`);
}

/** Chapter titles and handbook references, scene by scene, from script.md. */
function readScript(text) {
  const scenes = [];
  for (const line of text.split("\n")) {
    const head = line.match(/^## ([\w-]+)(?:\s*\{(.*)\})?/);
    if (head) {
      const chapter = (head[2] || "").match(/chapter="([^"]+)"/);
      scenes.push({ id: head[1], chapter: chapter ? chapter[1] : null, refs: [] });
      continue;
    }
    if (line.startsWith(">") && scenes.length) {
      for (const m of line.matchAll(/\b[1-6]\.\d+\b/g)) scenes[scenes.length - 1].refs.push(m[0]);
    }
  }
  return scenes;
}

const scriptScenes = readScript(readFileSync(join(project, "script.md"), "utf8"));
const timeline = JSON.parse(readFileSync(join(project, "build/timeline.json"), "utf8"));
const { title } = JSON.parse(readFileSync(join(project, "video.json"), "utf8"));
const byId = new Map(timeline.scenes.map((s) => [s.id, s]));

const chapters = [];
for (const sc of scriptScenes) {
  const t = byId.get(sc.id);
  if (!t) throw new Error(`scene ${sc.id} is in script.md but not in the timeline: run explainroo voice first`);
  if (sc.chapter || !chapters.length) {
    chapters.push({ t: Math.round(t.start * 10) / 10, title: sc.chapter || "Introduction", refs: [], text: [] });
  }
  const ch = chapters[chapters.length - 1];
  ch.text.push(t.text);
  for (const r of sc.refs) if (!ch.refs.includes(r)) ch.refs.push(r);
}

const data = {
  title,
  video: published.mp4,
  captions: published.vtt,
  poster: published.jpg,
  duration: Math.round(timeline.duration),
  chapters,
};
const out = `/*
 * Generated by tools/video/publish_video.mjs from ${project}. Do not edit by hand:
 * change script.md, re-render, and run the tool again.
 */
window.Atlas = window.Atlas || {};
Atlas.VIDEOS = Atlas.VIDEOS || {};
Atlas.VIDEOS[${JSON.stringify(id)}] = ${JSON.stringify(data, null, 2)};
`;
writeFileSync(join(SITE, `js/data/video-${id}.js`), out);
console.log(`Wrote js/data/video-${id}.js (${chapters.length} chapters)${dataOnly ? "" : ` and ${Object.values(published).join(", ")}`}.`);
