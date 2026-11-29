/**
 * Word import, step one: a .docx file (Word, or Google Docs downloaded as .docx) becomes a plain structure of
 * paragraphs. Everything runs in the browser, nothing is uploaded. mammoth is loaded on demand, so it costs
 * nothing until a customer picks a file. mammoth only reads the file: it never runs macros or scripts.
 * The mapper from mammoth's simple HTML to the structure is pure and tested without a browser.
 * See docs/word-import.md.
 */

export type ParaKind = "title" | "heading1" | "heading2" | "heading3" | "body" | "list" | "quote";

export interface DocParagraph { kind: ParaKind; text: string }

export interface DocImport {
  paragraphs: DocParagraph[];
  /** Words in the whole document, headings included. */
  words: number;
  imagesSkipped: number;
  tablesFlattened: number;
  /** Bold, italic or underline was present: text frames hold one style, so it was not kept. */
  emphasisDropped: boolean;
}

export const MAX_DOCX_BYTES = 5 * 1024 * 1024;
export const MAX_DOCX_WORDS = 60000;
/** Opened size of the file's parts above which a file is refused (a tiny file that unpacks to something huge). */
const MAX_UNPACKED_BYTES = 150 * 1024 * 1024;

export type DocxErrorCode = "too-big" | "too-long" | "unreadable" | "empty";

/** An error whose message is already plain words for the customer. */
export class DocxError extends Error {
  code: DocxErrorCode;
  constructor(code: DocxErrorCode, message: string) { super(message); this.name = "DocxError"; this.code = code; }
}

export const UNREADABLE_MESSAGE = "This file could not be read. Save it again as a Word document (.docx).";
export const NO_PICTURES_NOTE = "Pictures in the document were not imported; add them from the Photos panel.";

const countWords = (text: string): number => (text.trim() ? text.trim().split(/\s+/).length : 0);
export const formatCount = (n: number): string => n.toLocaleString("en-GB");

// ---------------------------------------------------------------- HTML to structure (pure)

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "\u2014", hellip: "…", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”" };

function decode(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const code = e[1]!.toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : "";
    }
    return NAMED[e.toLowerCase()] ?? m;
  });
}

/** Collapses runs of spaces and tabs inside one paragraph and trims it. Real line breaks never reach here. */
export const tidyText = (s: string): string => s.replace(/[\s ]+/g, " ").trim();

const attr = (attrs: string, name: string): string => new RegExp(`${name}\\s*=\\s*"([^"]*)"`, "i").exec(attrs)?.[1] ?? "";

/**
 * Turns the simple HTML mammoth makes (headings, paragraphs, lists, quotes, tables, pictures, bold and italic)
 * into paragraphs. Empty paragraphs are dropped and repeated spaces collapse; real paragraph breaks stay.
 */
export function htmlToDoc(html: string): DocImport {
  const paragraphs: DocParagraph[] = [];
  let imagesSkipped = 0, tablesFlattened = 0, emphasisDropped = false;

  type Open = { kind: ParaKind; text: string; prefix: string };
  const st: { cur: Open | null } = { cur: null };
  const lists: { ordered: boolean; n: number }[] = [];
  let quote = 0;
  let table = 0;
  let row: string[] | null = null;
  let cell: string | null = null;
  let skipLink = 0;

  const flush = () => {
    const c = st.cur;
    st.cur = null;
    if (!c) return;
    const text = tidyText(c.text);
    if (text) paragraphs.push({ kind: c.kind, text: c.prefix + text });
  };
  const start = (kind: ParaKind, prefix = "") => { flush(); st.cur = { kind, text: "", prefix }; };
  const plainKind = (): ParaKind => (quote > 0 ? "quote" : "body");

  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*?)(\/?)>|([^<]+)/g;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    if (m[5] !== undefined) {
      const text = decode(m[5]);
      if (skipLink > 0) continue;
      if (cell !== null) cell += text;
      else if (st.cur) st.cur.text += text;
      else if (text.trim()) { start(plainKind()); st.cur!.text += text; }
      continue;
    }
    const closing = m[1] === "/", tag = m[2]!.toLowerCase(), attrs = m[3] ?? "";
    const heading = /^h([1-6])$/.exec(tag);
    if (table > 0) {
      if (tag === "table") { if (closing) { table--; flush(); } else table++; }
      else if (tag === "tr") { if (closing) { if (row && row.some((c) => tidyText(c))) paragraphs.push({ kind: "body", text: row.map(tidyText).filter(Boolean).join(" | ") }); row = null; } else row = []; }
      else if (tag === "td" || tag === "th") { if (closing) { if (row && cell !== null) row.push(cell); cell = null; } else cell = ""; }
      else if (tag === "img" && !closing) imagesSkipped++;
      else if (tag === "br" && cell !== null) cell += " ";
      continue;
    }
    if (tag === "table") { if (!closing) { flush(); table = 1; tablesFlattened++; } continue; }
    if (heading) {
      if (closing) { flush(); continue; }
      const level = Number(heading[1]);
      start(/doc-title/.test(attr(attrs, "class")) ? "title" : level === 1 ? "heading1" : level === 2 ? "heading2" : "heading3");
    } else if (tag === "p") {
      if (closing) { if (st.cur && st.cur.kind !== "list") flush(); continue; }
      if (st.cur && (st.cur.kind === "list" || st.cur.prefix)) continue; // a paragraph inside a list item or footnote stays part of it
      start(/doc-title/.test(attr(attrs, "class")) ? "title" : plainKind());
    } else if (tag === "blockquote") { flush(); quote += closing ? -1 : 1; if (quote < 0) quote = 0; }
    else if (tag === "ul" || tag === "ol") {
      flush();
      if (closing) lists.pop(); else lists.push({ ordered: tag === "ol", n: 0 });
    } else if (tag === "li") {
      if (closing) { flush(); continue; }
      const l = lists[lists.length - 1];
      if (l) l.n += 1;
      const id = attr(attrs, "id");
      const note = /^(foot|end)note-(\d+)$/i.exec(id);
      if (note) { start("body", `[${note[2]}] `); }
      else start("list", l?.ordered ? `${l.n}. ` : "• ");
    } else if (tag === "br") {
      const c = st.cur;
      if (c) { const keep = c.kind === "list" ? "" : c.prefix; flush(); st.cur = { kind: c.kind, text: "", prefix: keep }; }
    } else if (tag === "img") { if (!closing) imagesSkipped++; }
    else if (tag === "strong" || tag === "b" || tag === "em" || tag === "i" || tag === "u") { if (!closing) emphasisDropped = true; }
    else if (tag === "a") {
      if (closing) { if (skipLink > 0) skipLink--; }
      else if (/^#(foot|end)note-ref/i.test(attr(attrs, "href"))) skipLink++;
    }
  }
  flush();

  const words = paragraphs.reduce((n, p) => n + countWords(p.text), 0);
  return { paragraphs, words, imagesSkipped, tablesFlattened, emphasisDropped };
}

/** Plain notes for the summary: what was left out or changed. */
export function importNotes(doc: DocImport): string[] {
  const notes: string[] = [];
  if (doc.imagesSkipped > 0) notes.push(NO_PICTURES_NOTE);
  if (doc.tablesFlattened > 0) notes.push(doc.tablesFlattened === 1 ? "A table was turned into plain lines of text." : `${doc.tablesFlattened} tables were turned into plain lines of text.`);
  if (doc.emphasisDropped) notes.push("Bold and italic words are shown in the plain style of the page.");
  return notes;
}

// ---------------------------------------------------------------- the file

/** Looks inside the zip's table of contents only (nothing is unpacked): is it a Word file, and does it unpack to a sane size? */
export function checkDocxZip(bytes: Uint8Array): void {
  const bad = () => new DocxError("unreadable", UNREADABLE_MESSAGE);
  if (bytes.length < 22 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) throw bad();
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 65535); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw bad();
  const entries = dv.getUint16(eocd + 10, true);
  let at = dv.getUint32(eocd + 16, true);
  let unpacked = 0, hasDocument = false;
  const dec = new TextDecoder();
  for (let i = 0; i < entries; i++) {
    if (at + 46 > bytes.length || dv.getUint32(at, true) !== 0x02014b50) throw bad();
    unpacked += dv.getUint32(at + 24, true);
    const nameLen = dv.getUint16(at + 28, true), extraLen = dv.getUint16(at + 30, true), commentLen = dv.getUint16(at + 32, true);
    if (dec.decode(bytes.subarray(at + 46, at + 46 + nameLen)) === "word/document.xml") hasDocument = true;
    at += 46 + nameLen + extraLen + commentLen;
  }
  if (!hasDocument || unpacked > MAX_UNPACKED_BYTES) throw bad();
}

/** Turns the file's bytes into mammoth's HTML. Replaceable so tests can run without a browser. */
export type DocxConverter = (buffer: ArrayBuffer) => Promise<string>;

interface MammothLike {
  convertToHtml(input: { arrayBuffer: ArrayBuffer }, options: Record<string, unknown>): Promise<{ value: string }>;
  images: { imgElement(fn: () => Promise<{ src: string }>): unknown };
}

/** Word's own names for paragraph styles, mapped to the few kinds the book understands. Add a line here for a new style. */
export const STYLE_MAP = [
  "p[style-name='Title'] => h1.doc-title:fresh",
  "p[style-name='Subtitle'] => p:fresh",
  "p[style-name='List Bullet'] => ul > li:fresh",
  "p[style-name='List Number'] => ol > li:fresh",
  "p[style-name='Quote'] => blockquote > p:fresh",
  "p[style-name='Intense Quote'] => blockquote > p:fresh",
];

/** mammoth, loaded on demand. Pictures are never read (each one becomes an empty picture tag we count). */
export const mammothConverter: DocxConverter = async (buffer) => {
  const mod = (await import("mammoth")) as unknown as { default?: MammothLike } & MammothLike;
  const mammoth = mod.default ?? mod;
  const result = await mammoth.convertToHtml({ arrayBuffer: buffer }, {
    styleMap: STYLE_MAP,
    convertImage: mammoth.images.imgElement(() => Promise.resolve({ src: "" })),
  });
  return result.value;
};

/** Reads a .docx file. Throws a DocxError with plain words when the file is too big, too long, not a Word file or empty. */
export async function readDocx(buffer: ArrayBuffer, convert: DocxConverter = mammothConverter): Promise<DocImport> {
  if (buffer.byteLength > MAX_DOCX_BYTES) throw new DocxError("too-big", "This file is bigger than 5 MB. Remove large pictures from the document, save it again, and try once more.");
  checkDocxZip(new Uint8Array(buffer));
  let html: string;
  try { html = await convert(buffer); } catch { throw new DocxError("unreadable", UNREADABLE_MESSAGE); }
  const doc = htmlToDoc(html);
  if (doc.words === 0) throw new DocxError("empty", "This document has no words to import.");
  if (doc.words > MAX_DOCX_WORDS) throw new DocxError("too-long", `This document has about ${formatCount(doc.words)} words. The limit is ${formatCount(MAX_DOCX_WORDS)} words. Split it into parts and import one part at a time.`);
  return doc;
}
