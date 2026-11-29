/**
 * Test helper: builds a small, valid .docx in memory with a tiny zip writer (stored entries, no compression),
 * so tests and browser checks need no extra library and no binary files in the repo. Only plain syntax, so
 * `node` can run it directly too. Nothing in the app imports it.
 */

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();

export function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const u16 = (v: number) => [v & 255, (v >>> 8) & 255];
const u32 = (v: number) => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];

/** A zip file with the given entries, stored without compression. */
export function zipStored(entries: Record<string, string | Uint8Array>): Uint8Array {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  const count = Object.keys(entries).length;
  for (const [name, content] of Object.entries(entries)) {
    const nameBytes = enc.encode(name);
    const data = typeof content === "string" ? enc.encode(content) : content;
    const crc = crc32(data);
    const local = Uint8Array.from([...u32(0x04034b50), ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nameBytes.length), ...u16(0)]);
    parts.push(local, nameBytes, data);
    central.push(Uint8Array.from([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nameBytes.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(offset)]), nameBytes);
    offset += local.length + nameBytes.length + data.length;
  }
  const centralSize = central.reduce((n, p) => n + p.length, 0);
  const end = Uint8Array.from([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(count), ...u16(count), ...u32(centralSize), ...u32(offset), ...u16(0)]);
  const all = [...parts, ...central, end];
  const out = new Uint8Array(all.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of all) { out.set(p, at); at += p.length; }
  return out;
}

const escapeXml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** One paragraph of a fixture: a Word style (Title, Heading1, Heading2, Heading3, Quote, ListBullet) and its text. */
export interface FixtureParagraph { style?: string; text: string; bold?: boolean; italic?: boolean }
export interface FixtureTable { table: string[][] }
export type FixtureBlock = FixtureParagraph | FixtureTable;

const STYLES = [["Title", "Title"], ["Heading1", "heading 1"], ["Heading2", "heading 2"], ["Heading3", "heading 3"], ["Quote", "Quote"], ["ListBullet", "List Bullet"]];

function run(text: string, bold?: boolean, italic?: boolean): string {
  const props = (bold ? "<w:b/>" : "") + (italic ? "<w:i/>" : "");
  return `<w:r>${props ? `<w:rPr>${props}</w:rPr>` : ""}<w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r>`;
}

function paragraphXml(p: FixtureParagraph): string {
  const style = p.style ? `<w:pPr><w:pStyle w:val="${p.style}"/></w:pPr>` : "";
  return `<w:p>${style}${run(p.text, p.bold, p.italic)}</w:p>`;
}

const PNG = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196, 137, 0, 0, 0, 10, 73, 68, 65, 84, 120, 156, 99, 0, 1, 0, 0, 5, 0, 1, 13, 10, 45, 180, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130]);

/** The bytes of a .docx made of these blocks. `image` adds a tiny picture at the end. */
export function buildDocx(blocks: FixtureBlock[], options: { image?: boolean } = {}): Uint8Array {
  const body = blocks.map((b) => "table" in b
    ? `<w:tbl>${b.table.map((row) => `<w:tr>${row.map((cell) => `<w:tc><w:p>${run(cell)}</w:p></w:tc>`).join("")}</w:tr>`).join("")}</w:tbl>`
    : paragraphXml(b)).join("");
  const image = options.image
    ? `<w:p><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="100" cy="100"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:blipFill><a:blip r:embed="rIdImg" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/></pic:blipFill></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`
    : "";
  const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const entries: Record<string, string | Uint8Array> = {
    "[Content_Types].xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`,
    "_rels/.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
    "word/_rels/document.xml.rels": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${options.image ? `<Relationship Id="rIdImg" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/pic.png"/>` : ""}</Relationships>`,
    "word/styles.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="${W}">${STYLES.map(([id, name]) => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/></w:style>`).join("")}</w:styles>`,
    "word/document.xml": `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="${W}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>${body}${image}</w:body></w:document>`,
  };
  if (options.image) entries["word/media/pic.png"] = PNG;
  return zipStored(entries);
}

/** The same bytes as a plain ArrayBuffer (what a file picker gives). */
export function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

/** A long, repeatable story for tests and browser checks: a title, `chapters` headings and about `words` words, no randomness. */
export function sampleBlocks(chapters = 3, words = 1500): FixtureBlock[] {
  const sentences = [
    "The road ran straight across the gravel plain toward the dunes.",
    "We stopped at noon beside a single camel thorn tree to eat and rest.",
    "Grandfather told the story of the year the rains came early.",
    "Every morning the light turned the sand from grey to copper.",
    "Nobody in the car spoke for a long while after that.",
  ];
  const names = ["The Road", "The Dunes", "The Rain", "The Return"];
  const blocks: FixtureBlock[] = [{ style: "Title", text: "Our Year in the Desert" }];
  const perChapter = Math.round(words / chapters);
  let n = 0;
  for (let c = 1; c <= chapters; c++) {
    blocks.push({ style: "Heading1", text: `Chapter ${c}: ${names[c - 1] ?? "More"}` });
    let w = 0;
    while (w < perChapter) {
      let para = "";
      for (let i = 0; i < 5; i++) para += `${sentences[n++ % sentences.length]} `;
      para = para.trim();
      blocks.push({ text: para });
      w += para.split(/\s+/).length;
    }
  }
  return blocks;
}
