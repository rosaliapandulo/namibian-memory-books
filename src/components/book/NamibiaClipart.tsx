import type { NamibiaClipartId } from "@/lib/book/studio";

/** Original single-colour clip art, one per destination. Drawn on a 100x100 canvas in the item colour. */
const art: Record<NamibiaClipartId, React.ReactNode> = {
  // Sossusvlei: layered red dunes under a sun
  dunes: <><circle cx="72" cy="26" r="11" /><path d="M0 78 L34 34 Q40 28 46 36 L74 78 Z" opacity=".55" /><path d="M20 82 Q58 40 100 70 L100 100 L0 100 Z" /></>,
  // Deadvlei: bare camelthorn tree on cracked clay
  "dead-tree": <><path d="M47 88 L50 52 L44 40 L36 24 L40 22 L47 34 L50 20 L55 20 L54 38 L62 28 L66 30 L58 46 L54 56 L58 88 Z" /><path d="M10 92 H90 V98 H10 Z" /><circle cx="80" cy="18" r="8" opacity=".5" /></>,
  // Etosha: elephant
  elephant: <><path d="M14 40 Q14 22 40 22 Q66 22 76 36 Q88 38 88 56 L88 82 H78 L76 62 L66 62 L66 82 H54 L52 66 L34 66 L32 82 H20 L20 60 Q8 60 10 82 H4 Q0 44 14 40 Z" /><circle cx="68" cy="34" r="2" fill="var(--studio-paper)" /></>,
  // Fish River Canyon: stepped canyon walls with a river
  canyon: <><path d="M0 30 H30 V44 H42 V60 H50 V78 H58 V60 H66 V44 H78 V30 H100 V100 H0 Z" /><path d="M46 100 Q54 86 52 70 H60 Q58 88 66 100 Z" fill="var(--studio-paper)" opacity=".6" /></>,
  // Skeleton Coast: shipwreck on the sand
  shipwreck: <><path d="M10 62 H90 L78 80 H24 Z" /><path d="M46 62 L48 20 L52 20 L52 62 Z" /><path d="M52 24 L74 52 H52 Z" opacity=".6" /><path d="M0 88 Q12 82 24 88 T48 88 T72 88 T100 88 V100 H0 Z" /></>,
  // Swakopmund: striped lighthouse
  lighthouse: <><path d="M40 90 L44 36 H56 L60 90 Z" /><path d="M42 54 H58 V62 H41 Z M41 74 H59 V82 H40 Z" fill="var(--studio-paper)" /><path d="M38 36 H62 V30 H38 Z M44 30 V20 Q50 12 56 20 V30 Z" /><path d="M14 94 H86 V98 H14 Z" /></>,
  // Spitzkoppe: granite arch and peaks
  arch: <><path d="M0 92 L18 52 L26 60 L42 30 L52 46 L62 38 L80 70 L100 92 Z" opacity=".6" /><path d="M12 92 V70 Q12 36 40 36 Q68 36 68 70 V92 H54 V72 Q54 52 40 52 Q26 52 26 72 V92 Z" /></>,
  // Kolmanskop: sand-filled ghost-town house
  "ghost-house": <><path d="M10 50 L50 22 L90 50 V90 H10 Z" /><rect x="22" y="58" width="16" height="20" fill="var(--studio-paper)" /><rect x="62" y="58" width="16" height="20" fill="var(--studio-paper)" /><rect x="43" y="68" width="14" height="22" fill="var(--studio-paper)" /><path d="M0 92 Q30 78 50 90 T100 86 V100 H0 Z" opacity=".7" /></>,
  // Damaraland: welwitschia, the oldest desert plant
  welwitschia: <><path d="M50 78 Q18 78 6 60 Q28 62 50 72 Q72 62 94 60 Q82 78 50 78 Z" /><path d="M50 72 Q30 50 10 44 Q36 40 50 66 Z" opacity=".7" /><path d="M50 72 Q70 50 90 44 Q64 40 50 66 Z" opacity=".7" /><path d="M0 88 H100 V94 H0 Z" /></>,
  // Zambezi / Caprivi: baobab
  baobab: <><path d="M40 90 Q44 66 42 46 Q30 40 22 28 L28 24 L40 32 L42 20 L48 20 L50 34 L58 22 L64 24 L58 38 L70 30 L74 34 L60 46 Q58 66 62 90 Z" /><path d="M20 92 H80 V97 H20 Z" /></>,
};

export function NamibiaClipart({ id, className, style }: { id: NamibiaClipartId; className?: string; style?: React.CSSProperties }) {
  return <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" fill="currentColor" role="img" aria-hidden="true" className={className} style={style}>{art[id]}</svg>;
}
