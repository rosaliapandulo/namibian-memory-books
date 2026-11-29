/**
 * Kids clip art: 24 simple, friendly pieces for children's books, drawn in code on a 100 x 100 canvas.
 * One style throughout: soft filled shapes in the item colour (`currentColor`), a lighter second tone that follows the
 * second colour (`--clip-accent`), and small details (eyes, spots) in the paper colour. Rounded ends, no hairlines, so
 * every piece reads at the size of a thumb. Each piece is a short string of SVG shapes (under 400 bytes), drawn by
 * src/components/book/KidsClipart.tsx. See docs/childrens-book.md.
 */
export const KIDS_CLIPART = [
  { id: "kids-sun", name: "Happy sun", category: "kids", tags: "sun sunny smile happy day summer warm weather children kids" },
  { id: "kids-moon", name: "Sleepy moon", category: "kids", tags: "moon night sleep bedtime crescent stars dream children kids" },
  { id: "kids-star", name: "Smiling star", category: "kids", tags: "star twinkle night wish shine smile children kids" },
  { id: "kids-cloud", name: "Fluffy cloud", category: "kids", tags: "cloud sky weather fluffy rain children kids" },
  { id: "kids-rainbow", name: "Rainbow", category: "kids", tags: "rainbow colours sky rain sun happy children kids" },
  { id: "kids-heart", name: "Big heart", category: "kids", tags: "heart love kind friend family children kids" },
  { id: "kids-flower", name: "Daisy flower", category: "kids", tags: "flower daisy garden spring petals bloom children kids" },
  { id: "kids-tree", name: "Round tree", category: "kids", tags: "tree leaves green forest garden nature children kids" },
  { id: "kids-house", name: "Little house", category: "kids", tags: "house home door roof village family children kids" },
  { id: "kids-bird", name: "Little bird", category: "kids", tags: "bird tweet sing wings nest fly children kids" },
  { id: "kids-fish", name: "Happy fish", category: "kids", tags: "fish sea swim water pond ocean bubbles children kids" },
  { id: "kids-butterfly", name: "Butterfly", category: "kids", tags: "butterfly insect wings garden flutter children kids" },
  { id: "kids-cat", name: "Friendly cat", category: "kids", tags: "cat kitten pet whiskers purr animal children kids" },
  { id: "kids-dog", name: "Friendly dog", category: "kids", tags: "dog puppy pet woof animal children kids" },
  { id: "kids-bear", name: "Teddy bear", category: "kids", tags: "bear teddy cuddly toy animal children kids" },
  { id: "kids-elephant", name: "Baby elephant", category: "kids", tags: "elephant trunk etosha africa animal safari children kids" },
  { id: "kids-giraffe", name: "Tall giraffe", category: "kids", tags: "giraffe tall neck spots africa animal safari children kids" },
  { id: "kids-zebra", name: "Stripy zebra", category: "kids", tags: "zebra stripes africa animal safari children kids" },
  { id: "kids-springbok", name: "Springbok", category: "kids", tags: "springbok antelope jump namibia africa animal safari children kids" },
  { id: "kids-meerkat", name: "Meerkat", category: "kids", tags: "meerkat suricate lookout kalahari namibia animal children kids" },
  { id: "kids-ostrich", name: "Ostrich", category: "kids", tags: "ostrich bird tall namibia africa animal safari children kids" },
  { id: "kids-baobab", name: "Baobab tree", category: "kids", tags: "baobab tree africa namibia caprivi big trunk children kids" },
  { id: "kids-football", name: "Football", category: "kids", tags: "football soccer ball sport play game children kids" },
  { id: "kids-balloon", name: "Balloon", category: "kids", tags: "balloon party birthday string float celebrate children kids" },
] as const;
export type KidsClipartId = (typeof KIDS_CLIPART)[number]["id"];

/** Short colour tokens, written out when a piece is drawn (see kidsArtMarkup): @p is the paper colour, @a the second colour. Every piece also gets round line ends and joins. */
const PAPER = "@p", ACC = "@a";
const r1 = (n: number) => Math.round(n * 10) / 10;
/** A point at `deg` degrees (0 = up) and distance `d` from (cx, cy). */
const xy = (cx: number, cy: number, d: number, deg: number): [number, number] => [r1(cx + d * Math.sin((deg * Math.PI) / 180)), r1(cy - d * Math.cos((deg * Math.PI) / 180))];
const dots = (pts: string, size: number, colour = PAPER, opacity = 1) => `<path d="${pts}" stroke="${colour}" stroke-width="${size}"${opacity < 1 ? ` opacity="${opacity}"` : ""}/>`;
const eyes = (x1: number, x2: number, y: number, r = 3) => dots(`M${x1} ${y}h.1M${x2} ${y}h.1`, r * 2);
const smile = (x: number, y: number, w: number) => `<path d="M${x - w} ${y}q${w} ${w} ${2 * w} 0" fill="none" stroke="${PAPER}" stroke-width="3"/>`;
/** The same shapes turned to face the other way. */
const flip = (s: string) => `<g transform="matrix(-1 0 0 1 100 0)">${s}</g>`;
const legs = (d: string, w = 6) => `<path d="${d}" stroke="currentColor" stroke-width="${w}" fill="none"/>`;

const petals = Array.from({ length: 6 }, (_, i) => { const [x, y] = xy(50, 38, 20, i * 60); return `<circle cx="${x}" cy="${y}" r="13"/>`; }).join("");
const rays = Array.from({ length: 8 }, (_, i) => { const [x1, y1] = xy(50, 50, 33, i * 45), [x2, y2] = xy(50, 50, 43, i * 45); return `M${x1} ${y1}L${x2} ${y2}`; }).join("");

/** The drawing of every piece, as SVG shapes. */
export const KIDS_ART: Record<KidsClipartId, string> = {
  "kids-sun": `<g stroke="currentColor" stroke-width="7"><path d="${rays}"/></g><circle cx="50" cy="50" r="25"/>${eyes(42, 58, 46)}${smile(50, 54, 7)}`,
  "kids-moon": `<path d="M60 8A44 44 0 1 0 92 64 36 36 0 0 1 60 8z"/><g fill="${ACC}" opacity=".7"><circle cx="78" cy="26" r="5"/><circle cx="88" cy="42" r="3"/><circle cx="68" cy="14" r="3"/></g><circle cx="30" cy="60" r="3" fill="${PAPER}"/>${smile(32, 72, 6)}`,
  "kids-star": `<path d="M50 11l11 25 27 3-20 19 6 27-24-14-24 14 6-27-20-19 27-3z" stroke="currentColor" stroke-width="8"/>${eyes(42, 58, 50, 3)}${smile(50, 58, 6)}`,
  "kids-cloud": `<g><circle cx="30" cy="60" r="18"/><circle cx="52" cy="44" r="23"/><circle cx="73" cy="58" r="17"/><rect x="30" y="58" width="43" height="20" rx="8"/></g><path d="M34 48q4-10 14-12" fill="none" stroke="${PAPER}" stroke-width="3" opacity=".6"/>`,
  "kids-rainbow": `<g fill="none" stroke-width="9"><path d="M9 78a41 41 0 0 1 82 0" stroke="currentColor"/><path d="M21 78a29 29 0 0 1 58 0" stroke="${ACC}" opacity=".65"/><path d="M33 78a17 17 0 0 1 34 0" stroke="currentColor"/></g><circle cx="12" cy="82" r="8"/><circle cx="88" cy="82" r="8"/>`,
  "kids-heart": `<path d="M50 88C14 62 6 38 19 23c12-12 26-6 31 7 5-13 19-19 31-7 13 15 5 39-31 65z"/><path d="M24 36q3-9 12-10" fill="none" stroke="${PAPER}" stroke-width="4" opacity=".6"/>`,
  "kids-flower": `<path d="M50 56V94" stroke="currentColor" stroke-width="6"/>${petals}<circle cx="50" cy="38" r="11" fill="${PAPER}"/><circle cx="50" cy="38" r="5.5" fill="${ACC}"/>`,
  "kids-tree": `<rect x="43" y="56" width="14" height="36" rx="5"/><circle cx="50" cy="36" r="27"/><circle cx="35" cy="48" r="16"/><circle cx="66" cy="48" r="16"/><g fill="${PAPER}" opacity=".3"><circle cx="40" cy="26" r="7"/><circle cx="60" cy="40" r="4"/></g>`,
  "kids-house": `<rect x="20" y="44" width="60" height="44" rx="4" fill="${ACC}" opacity=".6"/><path d="M8 50L50 14l42 36z" stroke="currentColor" stroke-width="5"/><rect x="42" y="60" width="16" height="28" rx="7"/><rect x="25" y="54" width="12" height="12" rx="2" fill="${PAPER}"/><rect x="63" y="54" width="12" height="12" rx="2" fill="${PAPER}"/><rect x="68" y="18" width="9" height="18" rx="2"/>`,
  "kids-bird": `<ellipse cx="46" cy="54" rx="29" ry="25"/><path d="M20 48L5 38l3 22z"/><path d="M72 46l17 6-17 7z" fill="${ACC}"/><circle cx="62" cy="46" r="4" fill="${PAPER}"/><path d="M30 56q15 18 31-2" fill="${PAPER}" opacity=".45"/>${legs("M40 78v14M52 78v14", 4)}`,
  "kids-fish": `<ellipse cx="42" cy="52" rx="32" ry="23"/><path d="M68 52L94 30v44z"/><circle cx="26" cy="46" r="4.5" fill="${PAPER}"/><path d="M46 33q9 19 0 38M58 38q6 14 0 28" fill="none" stroke="${PAPER}" stroke-width="3" opacity=".6"/><g fill="${ACC}" opacity=".6"><circle cx="12" cy="30" r="4"/><circle cx="20" cy="18" r="3"/></g>`,
  "kids-butterfly": `<path d="M50 48C42 12 6 12 12 40c3 12 22 14 38 8 16 6 35 4 38-8 6-28-30-28-38 8z"/><path d="M50 54C36 56 18 62 24 78c6 12 24 6 26-14 2 20 20 26 26 14 6-16-12-22-26-24z" fill="${ACC}" opacity=".75"/><rect x="46" y="30" width="8" height="46" rx="4"/><path d="M48 32Q42 18 36 14M52 32Q58 18 64 14" fill="none" stroke="currentColor" stroke-width="3"/>`,
  "kids-cat": `<path d="M24 94C14 62 28 52 50 52s36 10 26 42z"/><circle cx="50" cy="40" r="25"/><path d="M27 28L26 8l18 12zM73 28l1-20-18 12z"/>${eyes(41, 59, 38, 3.4)}<path d="M46 47h8l-4 5z" fill="${ACC}"/><path d="M20 42h14M20 50l14-3M80 42H66M80 50l-14-3" stroke="${PAPER}" stroke-width="2" opacity=".7"/>`,
  "kids-dog": `<ellipse cx="50" cy="46" rx="24" ry="25"/><ellipse cx="22" cy="48" rx="11" ry="21" fill="${ACC}"/><ellipse cx="78" cy="48" rx="11" ry="21" fill="${ACC}"/><ellipse cx="50" cy="58" rx="13" ry="10" fill="${PAPER}"/>${eyes(41, 59, 40, 3.4)}<ellipse cx="50" cy="53" rx="5" ry="3.6"/><path d="M50 56v5" stroke="currentColor" stroke-width="2.5"/>`,
  "kids-bear": `<g fill="currentColor"><circle cx="22" cy="24" r="12"/><circle cx="78" cy="24" r="12"/><circle cx="50" cy="46" r="30"/></g>${dots("M22 24h.1M78 24h.1", 12, ACC, 0.7)}<ellipse cx="50" cy="56" rx="14" ry="11" fill="${PAPER}"/>${eyes(38, 62, 40, 3.6)}<ellipse cx="50" cy="52" rx="6" ry="4.4"/>`,
  "kids-elephant": `<circle cx="26" cy="46" r="22"/><circle cx="74" cy="46" r="22"/>${dots("M26 46h.1M74 46h.1", 26, ACC, 0.5)}<ellipse cx="50" cy="46" rx="22" ry="26"/><path d="M44 58q-3 22 5 30 6 4 8-2" fill="none" stroke="currentColor" stroke-width="13"/>${eyes(41, 59, 40, 3)}`,
  "kids-giraffe": `<ellipse cx="42" cy="68" rx="25" ry="15"/><path d="M56 62L60 24h11L69 62z"/><ellipse cx="68" cy="20" rx="13" ry="8"/>${legs("M24 78v15M36 82v11M52 82v11M62 78v15")}${dots("M34 64h.1M50 70h.1M65 42h.1M64 53h.1", 8, PAPER, 0.55)}${dots("M74 18h.1", 4.4)}`,
  "kids-zebra": `<ellipse cx="42" cy="62" rx="27" ry="17"/><path d="M58 56l4-28h12l2 28z"/><ellipse cx="72" cy="24" rx="14" ry="9"/><path d="M64 18l-2-11 9 7zM74 16l5-9 2 11z"/>${legs("M24 74v19M36 78v15M54 78v15M64 74v19")}<path d="M30 48l4 28M42 46l2 32M54 48l-2 28M68 32l-3 12" stroke="${PAPER}" stroke-width="3"/>${dots("M78 22h.1", 4)}`,
  "kids-springbok": `<ellipse cx="42" cy="58" rx="26" ry="15"/><path d="M58 52l8-26h9l-3 30z"/><ellipse cx="73" cy="22" rx="11" ry="7"/><path d="M69 16Q64 6 68 2M76 15Q82 6 78 2M22 68L14 90M32 72v20M54 72v20M62 68l8 22" stroke="currentColor" stroke-width="4" fill="none"/><path d="M18 62h48" stroke="${ACC}" stroke-width="6" opacity=".6"/>${dots("M76 21h.1", 4)}`,
  "kids-meerkat": `<ellipse cx="50" cy="64" rx="18" ry="27"/><circle cx="50" cy="28" r="14"/><circle cx="39" cy="17" r="4.5"/><circle cx="61" cy="17" r="4.5"/>${dots("M43 27h.1M57 27h.1", 10, ACC, 0.9)}${eyes(43, 57, 27, 2)}<path d="M36 54l-2 14M64 54l2 14M40 90h-8M60 90h8M66 86q18 0 18-16" stroke="currentColor" stroke-width="5" fill="none"/>`,
  "kids-ostrich": `<ellipse cx="42" cy="62" rx="28" ry="22"/><path d="M60 52L66 20h8l-4 34z"/><ellipse cx="70" cy="16" rx="11" ry="7"/><path d="M78 15l12 3-12 3z" fill="${ACC}"/>${legs("M38 82l-2 12M50 82l2 12M30 94h12M46 94h12", 4)}<path d="M16 54q-8-14 4-18 0 14 12 14z" fill="${ACC}" opacity=".7"/>${dots("M72 14h.1", 4.4)}`,
  "kids-baobab": `<path d="M38 94C42 76 40 62 34 50h32c-6 12-8 26-4 44z"/><path d="M36 50L22 36M44 48L38 28M56 48l6-20M64 50l14-14" stroke="currentColor" stroke-width="5" fill="none"/>${dots("M20 32h.1M38 22h.1M62 22h.1M80 32h.1", 20, ACC, 0.85)}<path d="M46 62q2 14 0 26" stroke="${PAPER}" stroke-width="3" fill="none" opacity=".4"/>`,
  "kids-football": `<circle cx="50" cy="50" r="40"/><path d="M50 30l15 11-6 18H41l-6-18z" fill="${PAPER}"/><path d="M50 30V12M65 41l18-6M59 59l10 15M41 59L31 74M35 41l-18-6" stroke="${PAPER}" stroke-width="3.4"/>`,
  "kids-balloon": `<path d="M50 6C24 6 14 28 22 46c6 14 20 22 28 24 8-2 22-10 28-24C86 28 76 6 50 6z"/><path d="M44 72h12l-6 9z"/><path d="M50 81q-8 6 0 12t0 6" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M30 28q4-10 14-13" fill="none" stroke="${PAPER}" stroke-width="4" opacity=".55"/>`,
};

/** The markup of one piece as the renderer draws it: tokens written out, round line ends and joins on every stroke. */
export const kidsArtMarkup = (id: KidsClipartId): string => `<g stroke-linecap="round" stroke-linejoin="round">${KIDS_ART[id].replaceAll("@p", "var(--studio-paper)").replaceAll("@a", "var(--clip-accent,currentColor)")}</g>`;

/** Bytes of one piece's drawing as written here. A test keeps each under 400 and the whole pack under 24 KB. */
export const kidsArtBytes = (id: KidsClipartId): number => KIDS_ART[id].length;
