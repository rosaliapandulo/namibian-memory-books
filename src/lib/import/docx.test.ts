import { describe, expect, it } from "vitest";
import { buildDocx, sampleBlocks, toArrayBuffer, zipStored } from "./docx-fixture";
import { checkDocxZip, DocxError, htmlToDoc, importNotes, MAX_DOCX_BYTES, MAX_DOCX_WORDS, NO_PICTURES_NOTE, readDocx, STYLE_MAP, UNREADABLE_MESSAGE, type DocxConverter } from "./docx";

/** Runs mammoth the way the browser does, but from bytes (the node build of mammoth reads a buffer, not an ArrayBuffer). */
const realConverter: DocxConverter = async (buffer) => {
  const mod = (await import("mammoth")) as unknown as { default?: any };
  const mammoth = mod.default ?? mod;
  const r = await mammoth.convertToHtml({ buffer: Buffer.from(buffer) }, { styleMap: STYLE_MAP, convertImage: mammoth.images.imgElement(() => Promise.resolve({ src: "" })) });
  return r.value;
};
const asDoc = (blocks: Parameters<typeof buildDocx>[0], image = false) => toArrayBuffer(buildDocx(blocks, { image }));

describe("htmlToDoc", () => {
  it("maps headings, paragraphs, quotes and the title", () => {
    const d = htmlToDoc(`<h1 class="doc-title">My Book</h1><h1>One</h1><h2>Part</h2><h5>Deep</h5><p>Hello   world</p><blockquote><p>Said&nbsp;she</p></blockquote>`);
    expect(d.paragraphs).toEqual([
      { kind: "title", text: "My Book" }, { kind: "heading1", text: "One" }, { kind: "heading2", text: "Part" },
      { kind: "heading3", text: "Deep" }, { kind: "body", text: "Hello world" }, { kind: "quote", text: "Said she" },
    ]);
    expect(d.words).toBe(9);
  });

  it("drops empty paragraphs and collapses spaces", () => {
    const d = htmlToDoc(`<p></p><p>  </p><p>a \n  b\t c</p><p>&nbsp;</p>`);
    expect(d.paragraphs).toEqual([{ kind: "body", text: "a b c" }]);
  });

  it("decodes entities and keeps real paragraph breaks", () => {
    const d = htmlToDoc(`<p>Tom &amp; Jerry &#8217;s &lt;b&gt;</p><p>Second</p>`);
    expect(d.paragraphs.map((p) => p.text)).toEqual(["Tom & Jerry ’s <b>", "Second"]);
  });

  it("numbers lists and bullets them", () => {
    const d = htmlToDoc(`<ul><li>apples</li><li>pears</li></ul><ol><li>one</li><li>two</li></ol>`);
    expect(d.paragraphs.map((p) => p.text)).toEqual(["• apples", "• pears", "1. one", "2. two"]);
    expect(d.paragraphs.every((p) => p.kind === "list")).toBe(true);
  });

  it("ignores pictures and says so", () => {
    const d = htmlToDoc(`<p>Before</p><p><img src="" /></p><p>After</p>`);
    expect(d.paragraphs.map((p) => p.text)).toEqual(["Before", "After"]);
    expect(d.imagesSkipped).toBe(1);
    expect(importNotes(d)).toContain(NO_PICTURES_NOTE);
  });

  it("flattens tables to one line per row", () => {
    const d = htmlToDoc(`<p>Intro</p><table><tr><td><p>Name</p></td><td><p>Age</p></td></tr><tr><td><p>Ann</p></td><td><p>7</p></td></tr></table><p>Outro</p>`);
    expect(d.paragraphs.map((p) => p.text)).toEqual(["Intro", "Name | Age", "Ann | 7", "Outro"]);
    expect(d.tablesFlattened).toBe(1);
    expect(importNotes(d).some((n) => /table/.test(n))).toBe(true);
  });

  it("keeps footnote text as numbered lines and drops the back arrows", () => {
    const d = htmlToDoc(`<p>Text<sup><a href="#footnote-1" id="footnote-ref-1">[1]</a></sup></p><ol><li id="footnote-1"><p>A note <a href="#footnote-ref-1">↑</a></p></li></ol>`);
    expect(d.paragraphs.map((p) => p.text)).toEqual(["Text[1]", "[1] A note"]);
  });

  it("notes that bold and italic are not kept, and a line break starts a new line", () => {
    const d = htmlToDoc(`<p>Roses are <strong>red</strong><br />violets <em>blue</em></p>`);
    expect(d.paragraphs.map((p) => p.text)).toEqual(["Roses are red", "violets blue"]);
    expect(importNotes(d).some((n) => /bold/i.test(n))).toBe(true);
  });
});

describe("checkDocxZip", () => {
  it("accepts a real docx and refuses other bytes", () => {
    expect(() => checkDocxZip(buildDocx([{ text: "hi" }]))).not.toThrow();
    expect(() => checkDocxZip(new TextEncoder().encode("this is not a zip file at all, just text"))).toThrow(DocxError);
    expect(() => checkDocxZip(zipStored({ "readme.txt": "x" }))).toThrow(DocxError);
  });
});

describe("readDocx with the real mammoth", () => {
  it("reads a document built in code: title, headings, text and a picture", async () => {
    const d = await readDocx(asDoc([
      { style: "Title", text: "Our Trip" }, { style: "Heading1", text: "Day one" }, { text: "We left early.", bold: true },
      { style: "Quote", text: "Quiet roads" }, { style: "ListBullet", text: "water" }, { table: [["a", "b"]] },
    ], true), realConverter);
    expect(d.paragraphs.map((p) => p.kind)).toEqual(["title", "heading1", "body", "quote", "list", "body"]);
    expect(d.paragraphs[0]!.text).toBe("Our Trip");
    expect(d.paragraphs[5]!.text).toBe("a | b");
    expect(d.imagesSkipped).toBe(1);
    expect(d.tablesFlattened).toBe(1);
    expect(d.emphasisDropped).toBe(true);
  });

  it("counts words of a longer fixture", async () => {
    const d = await readDocx(asDoc(sampleBlocks(3, 1500)), realConverter);
    expect(d.words).toBeGreaterThan(1450);
    expect(d.paragraphs.filter((p) => p.kind === "heading1")).toHaveLength(3);
  });
});

describe("readDocx errors", () => {
  it("refuses a file over 5 MB", async () => {
    await expect(readDocx(new ArrayBuffer(MAX_DOCX_BYTES + 1), realConverter)).rejects.toMatchObject({ code: "too-big" });
  });
  it("gives the plain message for a corrupted or non-docx file", async () => {
    await expect(readDocx(toArrayBuffer(new TextEncoder().encode("hello, I am not a Word file at all")), realConverter)).rejects.toThrow(UNREADABLE_MESSAGE);
    const cut = buildDocx([{ text: "hi" }]).slice(0, 600); // a download that stopped half way
    await expect(readDocx(toArrayBuffer(cut), realConverter)).rejects.toThrow(UNREADABLE_MESSAGE);
  });
  it("refuses a document with no words, and one that is too long", async () => {
    await expect(readDocx(asDoc([{ text: "  " }]), realConverter)).rejects.toMatchObject({ code: "empty" });
    const longConverter: DocxConverter = async () => `<p>${"word ".repeat(MAX_DOCX_WORDS + 1)}</p>`;
    await expect(readDocx(asDoc([{ text: "x" }]), longConverter)).rejects.toMatchObject({ code: "too-long" });
  });
  it("turns a converter failure into the plain message", async () => {
    await expect(readDocx(asDoc([{ text: "x" }]), async () => { throw new Error("boom"); })).rejects.toThrow(UNREADABLE_MESSAGE);
  });
});
