import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getShopEnv } from "@/lib/shop/runtime.server";
import type { LibraryAsset } from "./asset-library";

export type AssetEdit = Partial<Pick<LibraryAsset, "title" | "archived" | "removed" | "revision" | "mime">> & { data?: string };
const prefix = "book-asset/";
const directory = () => path.join(process.cwd(), ".data", "book-asset-edits");

async function readLocal(id: string): Promise<AssetEdit | undefined> {
  try { return JSON.parse(await fs.readFile(path.join(directory(), id + ".json"), "utf8")); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; return undefined; }
}

export async function readAssetEdit(id: string): Promise<AssetEdit | undefined> {
  const db = getShopEnv()?.nmb_shop;
  if (!db) return readLocal(id);
  const row = await db.prepare("SELECT value FROM settings WHERE key = ?").bind(prefix + id).first<{ value: string }>();
  return row ? JSON.parse(row.value) : undefined;
}

export async function listAssetEdits(): Promise<Map<string, AssetEdit>> {
  const edits = new Map<string, AssetEdit>();
  const db = getShopEnv()?.nmb_shop;
  if (db) {
    const { results } = await db.prepare("SELECT key, json_remove(value, '$.data') AS metadata FROM settings WHERE key GLOB 'book-asset/*'").all<{ key: string; metadata: string }>();
    for (const row of results) edits.set(row.key.slice(prefix.length), JSON.parse(row.metadata));
  } else {
    const files = await fs.readdir(directory()).catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return [];
      throw error;
    });
    for (const file of files.filter(name => name.endsWith(".json"))) {
      const id = file.slice(0, -5);
      const edit = await readLocal(id);
      if (edit) {
        const { data: _bytes, ...metadata } = edit;
        edits.set(id, metadata);
      }
    }
  }
  return edits;
}

const pending = new Map<string, Promise<void>>();
export async function writeAssetEdit(id: string, patch: AssetEdit) {
  const db = getShopEnv()?.nmb_shop;
  if (db) {
    await db.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = json_patch(settings.value, excluded.value), updated_at = datetime('now')").bind(prefix + id, JSON.stringify(patch)).run();
    return;
  }
  const write = (pending.get(id) ?? Promise.resolve()).catch(() => {}).then(async () => {
    await fs.mkdir(directory(), { recursive: true });
    const target = path.join(directory(), id + ".json");
    const temp = target + "." + randomUUID() + ".tmp";
    await fs.writeFile(temp, JSON.stringify({ ...await readLocal(id), ...patch }), { flag: "wx" });
    await fs.rename(temp, target);
  });
  pending.set(id, write);
  try { await write; } finally { if (pending.get(id) === write) pending.delete(id); }
}
