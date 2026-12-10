import { createServer } from "node:http";
import { readFile, realpath } from "node:fs/promises";
import { extname, join, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const host = "127.0.0.1";
const port = Number(process.argv[2] ?? 8094);
if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  throw new Error("Pick an unused preview port between 1024 and 65535.");
}
const revision = process.argv[3] ?? "local";
if (!/^(?:local|[a-f0-9]{7,40})$/.test(revision)) throw new Error("Invalid preview revision.");
const origin = "http://" + host + ":" + port;
const build = fileURLToPath(new URL("../.output/", import.meta.url));
const publicRoot = await realpath(join(build, "public"));
const worker = (await import(pathToFileURL(join(build, "server", "index.mjs")).href)).default;

// No auth, customer records, orders, server functions or Vite dev routes.
const pages = new Set(["/", "/themes", "/create", "/sample-book", "/shop", "/pricing", "/how-it-works", "/print", "/delivery", "/returns", "/faq", "/privacy", "/terms", "/occasions", "/design-review"]);
const catalogue = /^\/(?:occasions|product)\/[a-z0-9-]+$/;
const assets = /^\/(?:favicon\.ico|(?:assets|brand|clipart|fonts|preview-scenes|samples|sounds|vendor)\/[a-z0-9_./-]+)$/i;
const contentTypes = {
  ".ico": "image/x-icon", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp",
  ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2",
  ".glb": "model/gltf-binary", ".wasm": "application/wasm", ".mp3": "audio/mpeg",
};
const responseHeaders = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "X-Preview-Revision": revision,
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; media-src 'self' blob:; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'",
};
const cache = new Map();

const server = createServer(async (request, response) => {
  function send(status, type, body) {
    response.writeHead(status, { ...responseHeaders, "Content-Type": type });
    response.end(request.method === "HEAD" ? undefined : body);
  }
  const unavailable = () => send(404, "text/plain", "Not in this design preview.");
  if (request.method !== "GET" && request.method !== "HEAD") {
    return send(405, "text/plain", "This preview does not accept uploads or server-side writes.");
  }
  try {
    const incoming = new URL(request.url, origin);
    const pathname = incoming.pathname;
    const path = pathname.replace(/\/$/, "") || "/";
    if (assets.test(path) && !path.split("/").some((part) => part.startsWith("."))) {
      const type = contentTypes[extname(path)];
      if (!type) return unavailable();
      const file = await realpath(join(publicRoot, path.slice(1)));
      if (!file.startsWith(publicRoot + sep)) return unavailable();
      return send(200, type, await readFile(file));
    }
    if (!pages.has(path) && !catalogue.test(path)) return unavailable();
    // Preserve only validated, public catalog filters for identical server and browser renders.
    // In particular, do not pass arbitrary query parameters, auth tokens, or preview data.
    const safe = new URLSearchParams();
    if (path === "/themes") {
      const occasion = incoming.searchParams.get("occasion");
      const style = incoming.searchParams.get("style");
      if (occasion && /^[a-z][a-z-]{0,39}$/.test(occasion)) safe.set("occasion", occasion);
      if (style && ["editorial", "linen", "photo", "minimal"].includes(style)) safe.set("style", style);
    }
    const allowed = safe.toString();
    const renderPath = allowed ? path + "?" + allowed : path;
    let html = cache.get(renderPath);
    if (!html) {
      // Never forward a visitor’s cookies, headers, query strings or runtime bindings to SSR.
      const result = await worker.fetch(new Request(origin + renderPath), {}, { waitUntil() {} });
      if (!result.ok) return send(result.status === 404 ? 404 : 503, "text/plain", "This preview page is unavailable.");
      html = await result.text();
      if (cache.size < 32) cache.set(renderPath, html);
    }
    return send(200, "text/html; charset=utf-8", html);
  } catch {
    return unavailable();
  }
});

server.listen(port, host, () => console.log("Goodness Bindery design preview: " + origin));
