// Tiny Node host for the demo build. The build is made for Cloudflare, so this file plays the part of the
// edge: it turns each Node request into a web Request, serves the built public files, and hands everything
// else to the site's own server code. Plain Node, no extra packages. Listens on 127.0.0.1 only.
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, "..", "..", ".output");
const publicDir = path.join(out, "public");
const port = Number(process.env.PORT || 4173);
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".ico": "image/x-icon",
  ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf", ".txt": "text/plain; charset=utf-8",
  ".mp3": "audio/mpeg", ".wav": "audio/wav", ".ogg": "audio/ogg", ".map": "application/json", ".webmanifest": "application/manifest+json",
};

async function serveFile(pathname) {
  let rel;
  try { rel = decodeURIComponent(pathname); } catch { return new Response("Bad request", { status: 400 }); }
  const file = path.resolve(publicDir, "." + rel);
  if (file !== publicDir && !file.startsWith(publicDir + path.sep)) return new Response("Not found", { status: 404 });
  try {
    if (!(await stat(file)).isFile()) return new Response("Not found", { status: 404 });
    const body = await readFile(file);
    const immutable = rel.startsWith("/assets/");
    return new Response(body, { headers: { "content-type": TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream", "cache-control": immutable ? "public, max-age=31536000, immutable" : "public, max-age=300" } });
  } catch { return new Response("Not found", { status: 404 }); }
}

const env = { ASSETS: { fetch: (req) => serveFile(new URL(req.url).pathname) } };
const mod = (await import(pathToFileURL(path.join(out, "server", "index.mjs")).href)).default;
const ctx = { waitUntil() {}, passThroughOnException() {} };

const server = http.createServer(async (req, res) => {
  try {
    const remote = req.socket.remoteAddress ?? "";
    if (!["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(remote)) { res.writeHead(403).end("Forbidden"); return; }
    const url = `http://${req.headers.host ?? "localhost"}${req.url}`;
    const hasBody = req.method !== "GET" && req.method !== "HEAD";
    const request = new Request(url, { method: req.method, headers: req.headers, body: hasBody ? req : undefined, duplex: hasBody ? "half" : undefined });
    const response = await mod.fetch(request, env, ctx);
    const headers = {};
    response.headers.forEach((v, k) => { if (k !== "set-cookie") headers[k] = v; });
    const cookies = response.headers.getSetCookie?.() ?? [];
    if (cookies.length) headers["set-cookie"] = cookies;
    res.writeHead(response.status, headers);
    if (!response.body || req.method === "HEAD") { res.end(); return; }
    const reader = response.body.getReader();
    for (;;) { const { done, value } = await reader.read(); if (done) break; res.write(value); }
    res.end();
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.writeHead(500, { "content-type": "text/plain" });
    res.end("Server error");
  }
});
server.listen(port, "127.0.0.1", () => console.log(`Demo server on http://127.0.0.1:${port}`));
