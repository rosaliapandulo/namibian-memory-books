/**
 * Text flow: pours one story into a chain of frames. Pure: it needs no DOM. The caller passes a `measure`
 * function (the browser uses a canvas, the tests use fixed letter widths), so a story breaks into the same
 * lines in the editor, the flip book and the print page. Widths and heights are cqw (percent of the page
 * width), which is also how the renderer draws them. See docs/typography.md.
 *
 * Soft hyphens (U+00AD) in the text mark where a word may break; a line that breaks there ends with "-".
 */

export interface FlowFont {
  family: string;
  weight: number;
  italic: boolean;
  /** Font size in cqw. */
  size: number;
  /** Letter spacing in em. */
  tracking: number;
  uppercase: boolean;
}

/** Width of `text` set in `font`, in cqw. */
export type Measure = (text: string, font: FlowFont) => number;

export interface FlowFrameIn {
  id: string;
  /** Size of the frame in cqw. */
  w: number;
  h: number;
  columns: number;
  /** Space between columns in cqw. */
  gap: number;
  font: FlowFont;
  /** Line height as a multiple of the font size. */
  leading: number;
  /** Space between paragraphs as a share of one line. */
  paragraphGap: number;
}

export interface FlowLine {
  text: string;
  /** The line ends with a hyphen because a word broke at a soft hyphen. */
  hyphen: boolean;
  /** The line is the last of its paragraph. */
  paraEnd: boolean;
  /** The first line of a paragraph that does not start a column: leave a gap above it. */
  gapBefore: boolean;
}

export interface FrameFlow {
  id: string;
  columns: FlowLine[][];
  /** The part of the story shown in this frame (soft hyphens removed). */
  text: string;
  lineCount: number;
  /** Size the lines were broken for, so a renderer can scale them when the frame is drawn at another size. */
  frameW: number;
  frameH: number;
  columnW: number;
  gap: number;
  font: FlowFont;
  leading: number;
  paragraphGap: number;
}

export interface StoryFlow {
  frames: FrameFlow[];
  /** What did not fit in the last frame. */
  overflow: string;
  overflowed: boolean;
}

const SHY = "­";
const EPS = 1e-6;

type Word = string[]; // the parts of one word, split at soft hyphens
const toWord = (raw: string): Word => raw.split(SHY).filter((p) => p.length > 0);
const plain = (w: Word) => w.join("");

/** Splits a story into paragraphs of words. Blank lines are dropped: every line break starts a paragraph. */
function paragraphsOf(text: string): Word[][] {
  return text.replace(/\r\n?/g, "\n").split("\n")
    .map((p) => p.split(/\s+/).filter(Boolean).map(toWord))
    .filter((p) => p.length > 0);
}

/** Puts a line's words back into text: nothing after a hyphen break, a line break after a paragraph, else a space. */
function joinLines(lines: FlowLine[]): string {
  let out = "";
  lines.forEach((l, i) => {
    const prev = lines[i - 1];
    if (prev) out += prev.hyphen ? "" : prev.paraEnd ? "\n" : " ";
    out += l.text;
  });
  return out;
}

export function flowStory(text: string, frames: readonly FlowFrameIn[], measure: Measure): StoryFlow {
  const paras = paragraphsOf(text);
  let para = 0, word = 0;
  /** The next line is the first of a paragraph. */
  let freshPara = true;
  const done = () => para >= paras.length;
  const advanceWord = () => { word += 1; if (word >= paras[para]!.length) { para += 1; word = 0; } };
  const results: FrameFlow[] = [];

  for (const f of frames) {
    const columns: FlowLine[][] = [];
    const colW = Math.max(0, (f.w - f.gap * (f.columns - 1)) / f.columns);
    const lineH = f.font.size * f.leading;
    const gapH = f.paragraphGap * lineH;
    const cache = new Map<string, number>();
    const width = (s: string) => {
      let v = cache.get(s);
      if (v === undefined) { v = measure(f.font.uppercase ? s.toUpperCase() : s, f.font); cache.set(s, v); }
      return v;
    };
    const space = width(" ");
    let lineCount = 0;

    for (let c = 0; c < f.columns; c++) {
      const col: FlowLine[] = [];
      columns.push(col);
      let y = 0;
      while (!done() && colW > 0) {
        const gap = freshPara && col.length > 0 ? gapH : 0;
        if (y + gap + lineH > f.h + EPS) break; // this column is full

        let text = ""; let used = 0; let hyphen = false; let empty = true;
        const here = para;
        while (para === here) {
          const current = paras[para]![word]!;
          const full = plain(current);
          const need = (empty ? 0 : space) + width(full);
          if (used + need <= colW + EPS) {
            text += (empty ? "" : " ") + full; used += need; empty = false; advanceWord(); continue;
          }
          // The word does not fit whole: break it at a soft hyphen if one fits.
          let k = 0;
          for (let n = current.length - 1; n >= 1; n--) {
            if (used + (empty ? 0 : space) + width(current.slice(0, n).join("") + "-") <= colW + EPS) { k = n; break; }
          }
          if (k > 0) {
            text += (empty ? "" : " ") + current.slice(0, k).join("");
            paras[para]![word] = current.slice(k); hyphen = true; empty = false; break;
          }
          if (empty) {
            // A word wider than the column: cut it by letters so no text is lost.
            const chars = Array.from(full);
            let n = chars.length - 1;
            while (n > 1 && width(chars.slice(0, n).join("")) > colW + EPS) n--;
            n = Math.max(1, n);
            text = chars.slice(0, n).join("");
            paras[para]![word] = toWord(chars.slice(n).join("")); empty = false;
          }
          break; // the rest of the word starts the next line
        }
        freshPara = para !== here;
        col.push({ text, hyphen, paraEnd: freshPara, gapBefore: gap > 0 });
        y += gap + lineH; lineCount += 1;
      }
    }
    const all = columns.flat();
    results.push({ id: f.id, columns, text: joinLines(all), lineCount, frameW: f.w, frameH: f.h, columnW: colW, gap: f.gap, font: f.font, leading: f.leading, paragraphGap: f.paragraphGap });
  }

  const overflow = done() ? "" : paras.slice(para).map((p, i) => (i === 0 ? p.slice(word) : p).map(plain).join(" ")).join("\n");
  return { frames: results, overflow, overflowed: overflow.length > 0 };
}
