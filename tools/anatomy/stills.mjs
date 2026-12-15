/**
 * Save the pictures a page renders with the site's own 3D code. It serves docs/ on a local
 * port, opens the given tools page in headless Chrome, and writes each picture the page posts
 * to /__save?id=<name> as <out>/<name>.webp. The page ends with a POST to /__done, or to
 * /__fail with the reason.
 *
 * CHROME sets the browser binary; it defaults to Google Chrome's macOS location.
 */
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
export const DOCS = join(ROOT, "docs");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TIMEOUT_MS = 10 * 60 * 1000;
/* What a picture may be named: lowercase words joined by hyphens. */
export const ID = /^[a-z0-9-]+$/;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".glb": "model/gltf-binary", ".wasm": "application/wasm" };

const body = (req) => new Promise((ok, fail) => {
  const parts = [];
  req.on("data", (c) => parts.push(c));
  req.on("end", () => ok(Buffer.concat(parts)));
  req.on("error", fail);
});

/**
 * Resolves to the number of pictures saved; rejects when the page fails, Chrome won't start, or it times out.
 * @param {{ page: string, out: string, query?: string }} job  page: a file name in tools/anatomy/
 */
export async function renderStills({ page, out, query = "" }) {
  const pageFile = join(ROOT, "tools", "anatomy", page);
  await mkdir(out, { recursive: true });
  let saved = 0, chrome = null, timer = null, server = null;
  try {
    await new Promise((done, fail) => {
      server = createServer(async (req, res) => {
        const url = new URL(req.url, "http://localhost");
        try {
          if (req.method === "POST" && url.pathname === "/__save") {
            const id = url.searchParams.get("id") || "";
            if (!ID.test(id)) { res.writeHead(400).end(); return; }
            await writeFile(join(out, id + ".webp"), await body(req));
            saved++;
            res.writeHead(204).end();
            return;
          }
          if (req.method === "POST" && url.pathname === "/__done") { res.writeHead(204).end(); done(); return; }
          if (req.method === "POST" && url.pathname === "/__fail") {
            const why = (await body(req)).toString();
            res.writeHead(204).end();
            fail(new Error(`The page failed: ${why}`));
            return;
          }
          if (req.method !== "GET") { res.writeHead(405).end(); return; }
          const file = url.pathname === "/__page.html" ? pageFile : normalize(join(DOCS, decodeURIComponent(url.pathname)));
          if (file !== pageFile && !file.startsWith(DOCS + sep)) { res.writeHead(403).end(); return; }
          const data = await readFile(file);
          res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" }).end(data);
        } catch (err) {
          if (err.code === "ENOENT") { res.writeHead(404).end(); return; }
          console.error(err);
          res.writeHead(500).end();
        }
      });
      server.listen(0, "127.0.0.1", () => {
        chrome = spawn(CHROME, ["--headless=new", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-first-run",
          "--force-prefers-reduced-motion", "--window-size=800,700", `http://127.0.0.1:${server.address().port}/__page.html${query}`], { stdio: "ignore" });
        chrome.on("error", (err) => fail(new Error(`Could not start Chrome (${CHROME}): ${err.message}. Set CHROME to its path.`)));
        timer = setTimeout(() => fail(new Error(`Timed out after ${TIMEOUT_MS / 60000} minutes with ${saved} pictures saved.`)), TIMEOUT_MS);
      });
    });
  } finally {
    clearTimeout(timer);
    if (chrome) chrome.kill();
    server.close();
  }
  return saved;
}
