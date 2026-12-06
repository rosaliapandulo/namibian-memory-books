import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { DESIGN_TEMPLATES } from "./design-templates";
import { catalogChange, templateFields, type TemplateCatalog } from "./template-catalog";
import { supabaseAdminCheck } from "@/lib/shop/admin.server";
import { getShopEnv } from "@/lib/shop/runtime.server";

const safeId = (id: string) => DESIGN_TEMPLATES.some((t) => t.id === id) || /^custom-[0-9a-f-]{36}$/.test(id);
const directory = () => path.join(process.cwd(), ".data", "templates");
const json = (value: unknown, status = 200) => Response.json(value, { status, headers: { "cache-control": "no-store" } });

async function readRows(): Promise<Array<{ id: string; value: string }>> {
  const db = getShopEnv()?.nmb_shop;
  if (db) return (await db.prepare("SELECT id, value FROM template_catalog").all<{ id: string; value: string }>()).results;
  try {
    const dir = directory();
    const files = await fs.readdir(dir);
    return Promise.all(files.filter((file) => file.endsWith(".json") && safeId(file.slice(0, -5))).map(async (file) => ({
      id: file.slice(0, -5), value: await fs.readFile(path.join(dir, file), "utf8"),
    })));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

export async function readCatalog(): Promise<TemplateCatalog> {
  const rows = await readRows();
  return Object.fromEntries(rows.flatMap<readonly [string, TemplateCatalog[string]]>(({ id, value }) => {
    if (!safeId(id)) return [];
    const decoded: unknown = JSON.parse(value);
    if (decoded === null) return [[id, null] as const];
    const parsed = templateFields.safeParse(decoded);
    return parsed.success ? [[id, parsed.data] as const] : [];
  }));
}

async function writeRow(id: string, value: string) {
  const db = getShopEnv()?.nmb_shop;
  if (db) {
    await db.prepare("INSERT INTO template_catalog (id, value) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET value = excluded.value").bind(id, value).run();
    return;
  }
  const dir = directory();
  await fs.mkdir(dir, { recursive: true });
  const temporary = path.join(dir, `${randomUUID()}.tmp`);
  try {
    await fs.writeFile(temporary, value, { flag: "wx" });
    await fs.rename(temporary, path.join(dir, `${id}.json`));
  } finally {
    await fs.rm(temporary, { force: true });
  }
}

export async function handleTemplateCatalog(request: Request): Promise<Response> {
  if (request.method === "GET") return json(await readCatalog());
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return json({ error: "Origin not allowed." }, 403);
  if (!(await supabaseAdminCheck(request)).ok) return json({ error: "Administrator access required." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return json({ error: "Send JSON template data." }, 415);
  if (Number(request.headers.get("content-length")) > 8192) return json({ error: "Template data is too large." }, 413);
  const body = await request.text();
  if (body.length > 8192) return json({ error: "Template data is too large." }, 413);
  const decoded: unknown = await Promise.resolve().then(() => JSON.parse(body)).catch(() => null);
  const input = catalogChange.safeParse(decoded);
  if (!input.success || !safeId(input.data.id)) return json({ error: "Check the template fields." }, 400);

  const change = input.data;
  const base = DESIGN_TEMPLATES.find((t) => t.id === change.id);
  const catalog = await readCatalog();
  if (change.action === "remove") {
    if (!base && !catalog[change.id]) return json({ error: "Template not found." }, 404);
    await writeRow(change.id, "null");
  } else {
    const source = DESIGN_TEMPLATES.find((t) => t.id === change.fields.baseId);
    if (!source || (base && source.id !== base.id) || (!base && source.interior) || (source.interior && change.fields.layout)) {
      return json({ error: "Choose a compatible starting design and layout." }, 400);
    }
    await writeRow(change.id, JSON.stringify(change.fields));
  }
  return json(await readCatalog());
}
