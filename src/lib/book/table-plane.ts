/* While the book lies on the table it is drawn in perspective. These turn what the pointer sees on
   screen back into the page's own flat coordinates, so dragging and dropping stay exact.
   With no tilt (or no layout, as in tests) they return the ordinary screen values. */
const BOARDS = ".studio-open-book, .studio-cover";

type Tilt = { board: HTMLElement; cos: number; sin: number; depth: number; x: number; y: number };

function tiltOf(el: Element): Tilt | null {
  const board = el.closest<HTMLElement>(BOARDS);
  const transform = board ? getComputedStyle(board).transform : "";
  if (!board || !transform.startsWith("matrix3d(")) return null;
  const m = transform.slice(9, -1).split(",").map(Number);
  const cos = m[5]!, sin = m[6]!, w = m[7]!;
  if (!sin || !w) return null;
  // The near edge (the bottom centre) is the hinge, so it sits where the layout put it.
  const box = board.getBoundingClientRect();
  return { board, cos, sin, depth: -sin / w, x: box.left + box.width / 2, y: box.bottom };
}

export function flatPoint(el: Element, clientX: number, clientY: number): { x: number; y: number } {
  const t = tiltOf(el);
  if (!t) return { x: clientX, y: clientY };
  const across = clientX - t.x, down = clientY - t.y;
  const y = (down * t.depth) / (t.cos * t.depth + down * t.sin);
  return { x: t.x + (across * (t.depth - y * t.sin)) / t.depth, y: t.y + y };
}

export function flatRect(el: HTMLElement): { x: number; y: number; left: number; top: number; width: number; height: number } {
  const t = tiltOf(el);
  if (!t) return el.getBoundingClientRect();
  let left = 0, top = 0;
  for (let node: HTMLElement | null = el; node && node !== t.board; node = node.offsetParent as HTMLElement | null) {
    left += node.offsetLeft;
    top += node.offsetTop;
  }
  const x = t.x - t.board.offsetWidth / 2 + left, y = t.y - t.board.offsetHeight + top;
  return { x, y, left: x, top: y, width: el.offsetWidth, height: el.offsetHeight };
}
