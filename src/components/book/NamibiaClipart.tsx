import type { ClipartId, NamibiaClipartId } from "@/lib/book/studio";
import { artClipart, WatercolourDefs } from "./ArtClipart";
import { frameArt } from "./FrameClipart";
import { moreArt } from "./MoreClipart";
import { stickerArt } from "./WildlifeStickers";
import { themeArt } from "./ThemeClipart";

/**
 * Original clip art drawn on a 100x100 canvas. Shapes use the item colour (currentColor); lighter
 * layers use opacity and the paper colour, so each piece reads as a two-tone illustration in any colour.
 */
const art: Record<NamibiaClipartId, React.ReactNode> = {
  // Sossusvlei: layered red dunes under a sun
  dunes: <><circle cx="72" cy="26" r="11" /><path d="M0 78 L34 34 Q40 28 46 36 L74 78 Z" fill="var(--clip-accent, currentColor)" opacity=".55" /><path d="M20 82 Q58 40 100 70 L100 100 L0 100 Z" /></>,
  // Deadvlei: bare camelthorn tree on cracked clay
  "dead-tree": <><path d="M47 88 L50 52 L44 40 L36 24 L40 22 L47 34 L50 20 L55 20 L54 38 L62 28 L66 30 L58 46 L54 56 L58 88 Z" /><path d="M10 92 H90 V98 H10 Z" /><circle cx="80" cy="18" r="8" fill="var(--clip-accent, currentColor)" opacity=".5" /></>,
  // Etosha: elephant
  elephant: <><path d="M14 40 Q14 22 40 22 Q66 22 76 36 Q88 38 88 56 L88 82 H78 L76 62 L66 62 L66 82 H54 L52 66 L34 66 L32 82 H20 L20 60 Q8 60 10 82 H4 Q0 44 14 40 Z" /><circle cx="68" cy="34" r="2" fill="var(--studio-paper)" /></>,
  // Fish River Canyon: stepped canyon walls with a river
  canyon: <><path d="M0 30 H30 V44 H42 V60 H50 V78 H58 V60 H66 V44 H78 V30 H100 V100 H0 Z" /><path d="M46 100 Q54 86 52 70 H60 Q58 88 66 100 Z" fill="var(--studio-paper)" opacity=".6" /></>,
  // Skeleton Coast: shipwreck on the sand
  shipwreck: <><path d="M10 62 H90 L78 80 H24 Z" /><path d="M46 62 L48 20 L52 20 L52 62 Z" /><path d="M52 24 L74 52 H52 Z" fill="var(--clip-accent, currentColor)" opacity=".6" /><path d="M0 88 Q12 82 24 88 T48 88 T72 88 T100 88 V100 H0 Z" /></>,
  // Swakopmund: striped lighthouse
  lighthouse: <><path d="M40 90 L44 36 H56 L60 90 Z" /><path d="M42 54 H58 V62 H41 Z M41 74 H59 V82 H40 Z" fill="var(--studio-paper)" /><path d="M38 36 H62 V30 H38 Z M44 30 V20 Q50 12 56 20 V30 Z" /><path d="M14 94 H86 V98 H14 Z" /></>,
  // Spitzkoppe: granite arch and peaks
  arch: <><path d="M0 92 L18 52 L26 60 L42 30 L52 46 L62 38 L80 70 L100 92 Z" fill="var(--clip-accent, currentColor)" opacity=".6" /><path d="M12 92 V70 Q12 36 40 36 Q68 36 68 70 V92 H54 V72 Q54 52 40 52 Q26 52 26 72 V92 Z" /></>,
  // Kolmanskop: sand-filled ghost-town house
  "ghost-house": <><path d="M10 50 L50 22 L90 50 V90 H10 Z" /><rect x="22" y="58" width="16" height="20" fill="var(--studio-paper)" /><rect x="62" y="58" width="16" height="20" fill="var(--studio-paper)" /><rect x="43" y="68" width="14" height="22" fill="var(--studio-paper)" /><path d="M0 92 Q30 78 50 90 T100 86 V100 H0 Z" fill="var(--clip-accent, currentColor)" opacity=".7" /></>,
  // Damaraland: welwitschia, the oldest desert plant
  welwitschia: <><path d="M50 78 Q18 78 6 60 Q28 62 50 72 Q72 62 94 60 Q82 78 50 78 Z" /><path d="M50 72 Q30 50 10 44 Q36 40 50 66 Z" fill="var(--clip-accent, currentColor)" opacity=".7" /><path d="M50 72 Q70 50 90 44 Q64 40 50 66 Z" fill="var(--clip-accent, currentColor)" opacity=".7" /><path d="M0 88 H100 V94 H0 Z" /></>,
  // Zambezi / Caprivi: baobab
  baobab: <><path d="M40 90 Q44 66 42 46 Q30 40 22 28 L28 24 L40 32 L42 20 L48 20 L50 34 L58 22 L64 24 L58 38 L70 30 L74 34 L60 46 Q58 66 62 90 Z" /><path d="M20 92 H80 V97 H20 Z" /></>,
  // Oryx (gemsbok): long straight horns, face mask
  oryx: <><path d="M22 52 Q24 40 40 40 H70 Q76 30 80 26 L82 28 Q80 34 78 42 Q84 46 82 52 L76 56 V86 H70 L68 62 H46 L42 86 H36 L34 62 Q24 62 22 52 Z" /><path d="M78 26 L66 4 L68 3 L80 24 Z M82 26 L76 4 L78 3 L84 25 Z" /><path d="M70 44 H80 L78 52 H72 Z" fill="var(--studio-paper)" opacity=".75" /><path d="M40 44 H66 V52 H40 Z" opacity=".35" fill="var(--studio-paper)" /><path d="M22 52 Q14 56 16 68 L18 68 Q18 58 24 56 Z" /></>,
  // Flamingo standing on one leg
  flamingo: <><path d="M44 12 Q56 8 58 20 Q60 32 48 40 Q66 38 72 50 Q74 60 60 64 Q46 64 40 54 Q36 44 48 36 Q54 30 52 22 Q50 16 44 18 Z" /><path d="M42 14 L30 22 L40 20 Z" fill="var(--clip-accent, currentColor)" opacity=".6" /><path d="M54 64 L54 96 H56 L56 64 Z M56 78 L66 72 L67 74 L56 80 Z" /><path d="M48 46 Q58 42 66 50 Q60 58 50 54 Z" fill="var(--studio-paper)" opacity=".35" /><path d="M20 96 Q50 90 80 96 V98 H20 Z" fill="var(--clip-accent, currentColor)" opacity=".4" /></>,
  // Ostrich
  ostrich: <><path d="M58 8 Q66 8 66 14 L72 16 L66 18 Q62 20 62 26 L60 46 Q78 46 82 60 Q80 70 66 70 H44 Q30 68 26 56 Q40 48 56 46 L56 24 Q52 14 58 8 Z" /><path d="M30 56 Q44 50 60 52 Q72 54 78 60 Q66 64 52 62 Q38 62 30 56 Z" fill="var(--studio-paper)" opacity=".35" /><path d="M48 70 L44 94 H50 L54 70 Z M62 70 L66 94 H72 L66 70 Z" /></>,
  // Meerkat standing guard
  meerkat: <><path d="M46 14 Q56 12 58 22 Q60 28 56 32 Q64 40 64 58 Q64 76 58 86 L62 92 H52 L50 86 H46 L44 92 H34 L38 86 Q32 74 34 56 Q34 40 42 32 Q38 26 40 20 Q42 15 46 14 Z" /><circle cx="50" cy="21" r="2.2" fill="var(--studio-paper)" /><path d="M42 44 Q50 40 58 44 Q60 60 56 74 Q50 78 44 74 Q40 60 42 44 Z" fill="var(--studio-paper)" opacity=".35" /><path d="M40 40 Q34 46 36 52 L40 48 Z M60 40 Q66 46 64 52 L60 48 Z" /><path d="M58 84 Q72 84 76 96 L72 96 Q68 88 58 88 Z" /></>,
  // Cheetah running
  cheetah: <><path d="M10 48 Q14 40 24 42 L34 38 Q54 34 70 38 Q80 36 86 30 Q92 32 92 38 Q88 44 80 44 L76 50 L90 64 L86 68 L70 56 L56 56 L44 70 L40 66 L48 54 L32 54 L16 66 L12 62 L24 50 Q14 52 10 48 Z" /><path d="M86 30 L80 26 L84 34 Z" /><g fill="var(--studio-paper)" opacity=".55"><circle cx="40" cy="44" r="2" /><circle cx="50" cy="42" r="2" /><circle cx="60" cy="44" r="2" /><circle cx="46" cy="49" r="1.6" /><circle cx="56" cy="49" r="1.6" /><circle cx="68" cy="45" r="1.6" /></g><path d="M10 48 Q2 46 2 54 Q2 60 8 60 L8 56 Q6 52 10 52 Z" /></>,
  // Giraffe
  giraffe: <><path d="M60 6 L64 4 L66 10 Q72 12 72 18 L64 20 L60 46 Q72 48 74 58 L74 94 H68 V70 H56 L54 94 H48 L46 70 Q36 70 34 60 L34 94 H28 V58 Q30 48 44 48 L54 46 L56 14 Q56 8 60 6 Z" /><g fill="var(--studio-paper)" opacity=".5"><path d="M57 24 h4 v5 h-4z M56 34 h4 v5 h-4z M40 54 h6 v6 h-6z M50 54 h6 v6 h-6z M62 54 h6 v6 h-6z M44 62 h6 v5 h-6z M58 62 h6 v5 h-6z" /></g><circle cx="66" cy="13" r="1.6" fill="var(--studio-paper)" /></>,
  // Zebra
  zebra: <><path d="M18 46 Q20 36 32 36 H66 Q72 26 82 22 Q88 24 88 32 Q86 40 80 44 L78 54 V88 H72 L70 62 H44 L40 88 H34 L32 62 Q22 62 18 54 Z" /><g fill="var(--studio-paper)" opacity=".7"><path d="M36 36 L40 58 H43 L39 36 Z M46 36 L50 60 H53 L49 36 Z M56 36 L60 60 H63 L59 36 Z M66 38 L70 58 H72 L69 38 Z M76 28 L79 40 H81 L78 27 Z" /></g><path d="M82 22 L78 14 L84 20 Z M66 30 Q70 24 76 22 L74 26 Q70 28 68 32 Z" /><path d="M18 46 Q10 50 12 62 L14 62 Q14 54 20 52 Z" /></>,
};

/** Every piece: Namibian places and wildlife (this file) plus the book-theme pack (ThemeClipart.tsx). */
// The colour wildlife stickers come last so they replace the one-colour animals of the same ids above.
const allArt: Record<ClipartId, React.ReactNode> = { ...art, ...themeArt, ...moreArt, ...artClipart, ...frameArt, ...stickerArt };

export function NamibiaClipart({ id, className, style }: { id: ClipartId; className?: string; style?: React.CSSProperties }) {
  return <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" fill="currentColor" role="img" aria-hidden="true" className={className} style={style}>{id.startsWith("wc-") && <WatercolourDefs />}{allArt[id]}</svg>;
}
