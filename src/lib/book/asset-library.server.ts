import { builtInById } from "./builtin-assets";
import { listAssetEdits, readAssetEdit, writeAssetEdit, type AssetEdit } from "./asset-edits.server";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getShopEnv } from "@/lib/shop/runtime.server";
import { supabaseAdminCheck } from "@/lib/shop/admin.server";
import { ASSET_MAX_BYTES, type LibraryAsset } from "./asset-library";

type AssetRow = LibraryAsset & { data: string };
const directory = () => path.join(process.cwd(), ".data", "book-assets");
const safeId = (id: string) => /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id);
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

async function readLocal(id: string): Promise<AssetRow | null> {
  try {
    return JSON.parse(await fs.readFile(path.join(directory(), id + ".json"), "utf8")) as AssetRow;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

async function listAssets(admin: boolean): Promise<LibraryAsset[]> {
  const db = getShopEnv()?.nmb_shop;
  if (db) {
    const { results } = await db.prepare(admin ? "SELECT id, title, kind, mime, archived FROM book_assets ORDER BY title, id" : "SELECT id, title, kind, mime, archived FROM book_assets WHERE archived = 0 ORDER BY title, id").all<Omit<LibraryAsset, "archived"> & { archived: number }>();
    return results.map((row) => ({ ...row, archived: row.archived === 1 }));
  }
  const files = await fs.readdir(directory()).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const rows: LibraryAsset[] = [];
  for (const file of files) {
    if (!file.endsWith(".json") || !safeId(file.slice(0, -5))) continue;
    const row = await readLocal(file.slice(0, -5));
    if (row && (admin || !row.archived)) rows.push({ id: row.id, title: row.title, kind: row.kind, mime: row.mime, archived: row.archived === true });
  }
  return rows.sort((a, b) => a.title.localeCompare(b.title));
}

async function bodyBytes(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return Buffer.alloc(0);
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > ASSET_MAX_BYTES) { await reader.cancel(); return null; }
      chunks.push(value);
    }
    return Buffer.concat(chunks, length);
  } finally {
    reader.releaseLock();
  }
}

function imageMime(bytes: Buffer) {
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "image/png";
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "image/jpeg";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export async function handleBookAssets(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  const db = getShopEnv()?.nmb_shop;
  const builtin = id ? builtInById.get(id) : undefined;
  if (id !== null && !safeId(id) && !builtin) return json({ error: "Invalid asset." }, 400);
  if (request.method === "GET") {
    if (!id) {
      const admin = url.searchParams.get("view") === "admin";
      if (admin && !(await supabaseAdminCheck(request)).ok) return json({ error: "Administrator access required." }, 403);
      const [uploads, edits] = await Promise.all([listAssets(true), listAssetEdits()]);
      const rows = uploads.map(row => ({ ...row, ...edits.get(row.id) }));
      for (const [assetId, edit] of edits) {
        const item = builtInById.get(assetId);
        if (item) rows.push({ id: assetId, title: item.title, kind: item.artwork ? "clipart" : "image", mime: "", archived: item.group === "retired", ...edit });
      }
      const picker = url.searchParams.get("view") === "picker";
      return json(rows.filter(row => {
        if (admin) return true;
        if (builtInById.has(row.id)) return picker;
        return !row.archived && !row.removed;
      }));
    }
    if (url.searchParams.has("revision")) {
      const edit = await readAssetEdit(id);
      if (!edit?.data || edit.revision !== url.searchParams.get("revision")) return json({ error: "Artwork has changed. Refresh the library." }, 404);
      return new Response(Uint8Array.from(Buffer.from(edit.data, "base64")), { headers: { "content-type": edit.mime!, "x-content-type-options": "nosniff", "cache-control": "no-store" } });
    }
    const row = db
      ? await db.prepare("SELECT id, title, kind, mime, data FROM book_assets WHERE id = ?").bind(id).first<AssetRow>()
      : await readLocal(id);
    if (!row) return json({ error: "Asset not found." }, 404);
    return new Response(Uint8Array.from(Buffer.from(row.data, "base64")), { headers: {
      "content-type": row.mime,
      "x-content-type-options": "nosniff",
      "cache-control": "no-store",
    } });
  }

  const origin = request.headers.get("origin");
  if (origin && origin !== url.origin) return json({ error: "Origin not allowed." }, 403);
  if (!(await supabaseAdminCheck(request)).ok) return json({ error: "Administrator access required." }, 403);
  if (request.method === "PATCH" || request.method === "DELETE") {
    if (!id) return json({ error: "Choose an asset." }, 400);
    if (!builtin && !(db ? await db.prepare("SELECT id FROM book_assets WHERE id = ?").bind(id).first() : await readLocal(id))) {
      return json({ error: "Asset not found." }, 404);
    }
    const patch: AssetEdit = {};
    if (request.method === "DELETE") {
      if (url.searchParams.get("scope") !== "library") return json({ error: "Choose remove from library." }, 405);
      patch.removed = true;
    } else {
      const title = url.searchParams.get("title")?.trim();
      if (title !== undefined) {
        if (!title || title.length > 100) return json({ error: "Enter a name up to 100 characters." }, 400);
        patch.title = title;
      }
      for (const key of ["archived", "removed"] as const) {
        const value = url.searchParams.get(key);
        if (value === null) continue;
        if (value !== "true" && value !== "false") return json({ error: "Invalid library status." }, 400);
        patch[key] = value === "true";
      }
      if (request.body) {
        const bytes = await bodyBytes(request);
        if (!bytes) return json({ error: "Choose an image up to 1 MB." }, 413);
        const mime = imageMime(bytes);
        if (!mime) return json({ error: "Use a PNG, JPEG or WebP file." }, 415);
        Object.assign(patch, { mime, data: bytes.toString("base64"), revision: randomUUID() });
      }
      if (!Object.keys(patch).length) return json({ error: "Choose a change." }, 400);
    }
    await writeAssetEdit(id, patch);
    return new Response(null, { status: 204 });
  }
  if (request.method !== "POST") return json({ error: "Unsupported method." }, 405);

  const title = url.searchParams.get("title")?.trim() ?? "";
  const kind = url.searchParams.get("kind");
  if (!title || title.length > 100 || (kind !== "clipart" && kind !== "image")) return json({ error: "Enter a name and choose an asset type." }, 400);
  if (Number(request.headers.get("content-length")) > ASSET_MAX_BYTES) return json({ error: "Choose an image under 1 MB." }, 413);
  const bytes = await bodyBytes(request);
  if (!bytes) return json({ error: "Choose an image under 1 MB." }, 413);
  const mime = imageMime(bytes);
  if (!mime) return json({ error: "Use a PNG, JPEG or WebP file." }, 415);
  const asset: LibraryAsset = { id: randomUUID(), title, kind, mime };
  const data = bytes.toString("base64");
  if (db) await db.prepare("INSERT INTO book_assets (id, title, kind, mime, data) VALUES (?, ?, ?, ?, ?)").bind(asset.id, title, kind, mime, data).run();
  else {
    await fs.mkdir(directory(), { recursive: true });
    const target = path.join(directory(), asset.id + ".json");
    const temporary = target + ".tmp";
    try {
      await fs.writeFile(temporary, JSON.stringify({ ...asset, data }), { flag: "wx" });
      await fs.rename(temporary, target);
    } finally {
      await fs.rm(temporary, { force: true });
    }
  }
  return json(asset, 201);
}
