import type { ClipartId, NamibiaClipartId, StyleClipartId } from "@/lib/book/studio";
import { artClipart, WatercolourDefs } from "./ArtClipart";
import { frameArt } from "./FrameClipart";
import { moreArt } from "./MoreClipart";
import { plantArt } from "./PlantClipart";
import { kidsArt } from "./KidsClipart";
import { stickerArt } from "./WildlifeStickers";
import { themeArt } from "./ThemeClipart";
import { weddingArt } from "./WeddingClipart";
import { babyArt } from "./BabyClipart";
import { birthdayArt } from "./BirthdayClipart";
import { graduationArt } from "./GraduationClipart";
import { familyArt } from "./FamilyClipart";
import { travelArt } from "./TravelClipart";
import { friendsArt } from "./FriendsClipart";
import { memorialArt } from "./MemorialClipart";
import { memoriesArt } from "./MemoriesClipart";
import { styleStickers } from "./StyleStickers";
import { styleWatercolours } from "./StyleWatercolours";
import { styleLineArt } from "./StyleLineArt";

/**
 * Original clip art drawn on a 100x100 canvas. Shapes use the item colour (currentColor); lighter
 * layers use opacity and the paper colour, so each piece reads as a two-tone illustration in any colour.
 */
const art: Record<NamibiaClipartId, React.ReactNode> = {
  // Sossusvlei: layered red dunes under a sun
  dunes: <><circle cx="74" cy="26" r="17" fill="var(--clip-accent, currentColor)" opacity=".22" /><circle cx="74" cy="26" r="10.5" fill="var(--clip-accent, currentColor)" opacity=".75" /><path d="M0 64 L24 46 Q31 41 38 48 L62 68 L100 56 V100 H0 Z" fill="var(--clip-accent, currentColor)" opacity=".4" /><path d="M0 74 Q22 52 46 58 Q72 64 100 54 V100 H0 Z" fill="var(--clip-accent, currentColor)" opacity=".75" /><path d="M0 86 Q30 68 58 76 Q82 82 100 72 V100 H0 Z" /><path d="M8 93 Q22 89 36 93 M52 90 Q68 85 84 90" fill="none" stroke="var(--studio-paper)" strokeWidth="1.2" strokeLinecap="round" opacity=".5" /></>,
  // Deadvlei: bare camelthorn tree on cracked clay
  "dead-tree": <><circle cx="78" cy="22" r="9" fill="var(--clip-accent, currentColor)" opacity=".55" /><path d="M0 66 Q26 44 54 58 Q78 68 100 52 V100 H0 Z" fill="var(--clip-accent, currentColor)" opacity=".5" /><path d="M0 78 H100 V100 H0 Z" opacity=".3" /><path d="M10 94 L22 84 L34 90 M30 98 L46 88 L60 94 L76 84 M66 100 L80 92 L96 96 M44 80 L52 86" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" opacity=".6" /><path d="M44 88 L46 60 Q46 52 42 46 L30 30 L33 28 L44 40 L44 22 L48 22 L48 42 L58 30 L61 32 L52 48 Q50 54 52 62 L54 88 Z" /><path d="M31 30 L22 26 M31 30 L28 20 M59 31 L68 24 M60 32 L66 38 M45 24 L38 16 M47 24 L52 14 M81 88 L82 72 L77 64 M82 72 L88 64 M82 76 L91 72" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></>,
  // Etosha: elephant
  elephant: <><path d="M14 40 Q14 22 40 22 Q66 22 76 36 Q88 38 88 56 L88 82 H78 L76 62 L66 62 L66 82 H54 L52 66 L34 66 L32 82 H20 L20 60 Q8 60 10 82 H4 Q0 44 14 40 Z" /><circle cx="68" cy="34" r="2" fill="var(--studio-paper)" /></>,
  // Fish River Canyon: stepped canyon walls with a river
  canyon: <><circle cx="50" cy="20" r="9" fill="var(--clip-accent, currentColor)" opacity=".6" /><path d="M34 40 H70 V100 H34 Z" fill="var(--clip-accent, currentColor)" opacity=".3" /><path d="M0 24 H20 V34 H27 V46 H32 V58 H36 V72 H40 V100 H0 Z" /><path d="M100 28 H82 V38 H75 V50 H70 V62 H66 V76 H60 V100 H100 Z" /><path d="M0 34 H27 V40 H0 Z M0 52 H34 V58 H0 Z M0 68 H38 V74 H0 Z M100 38 H75 V44 H100 Z M100 56 H68 V62 H100 Z M100 72 H62 V78 H100 Z" fill="var(--clip-accent, currentColor)" opacity=".5" /><path d="M44 100 Q47 88 45 78 Q43 70 50 62 L53 62 Q48 72 50 80 Q54 90 56 100 Z" fill="var(--studio-paper)" opacity=".8" /></>,
  // Skeleton Coast: shipwreck on the sand
  shipwreck: <><circle cx="22" cy="24" r="10" fill="var(--clip-accent, currentColor)" opacity=".35" /><path d="M0 40 Q25 34 50 40 T100 40 V47 H0 Z" fill="var(--clip-accent, currentColor)" opacity=".2" /><path d="M0 66 Q12 62 25 66 T50 66 T75 66 T100 66 V100 H0 Z" fill="var(--clip-accent, currentColor)" opacity=".55" /><g transform="rotate(-8 50 70)"><path d="M18 62 L82 62 L74 80 Q50 86 28 80 Z" /><path d="M24 68 H77 M26 74 H72" fill="none" stroke="var(--studio-paper)" strokeWidth="1" opacity=".5" /><path d="M46 62 L48 22 L51 22 L50 62 Z M66 62 L67 40 L70 38 L69 62 Z" /><path d="M51 24 L72 50 L63 48 L66 56 L51 52 Z" fill="var(--clip-accent, currentColor)" opacity=".75" /><path d="M49 24 L24 62 M49 24 L78 62" fill="none" stroke="currentColor" strokeWidth=".8" opacity=".6" /></g><path d="M0 86 Q30 76 60 86 T100 84 V100 H0 Z" /><path d="M78 20 Q82 16 86 20 Q90 16 94 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></>,
  // Swakopmund: striped lighthouse
  lighthouse: <><path d="M50 26 L100 8 V36 Z M50 26 L0 10 V38 Z" fill="var(--clip-accent, currentColor)" opacity=".25" /><path d="M0 84 Q12 80 25 84 T50 84 T75 84 T100 84 V100 H0 Z" fill="var(--clip-accent, currentColor)" opacity=".5" /><path d="M16 92 L30 76 L40 84 L44 92 Z M58 92 L68 80 L82 88 L88 92 Z" opacity=".85" /><path d="M40 88 L44 36 H56 L60 88 Z" /><path d="M42.2 56 H57.8 L58.7 66 H41.3 Z M40.7 76 H59.3 L60 84 H40.5 Z" fill="var(--clip-accent, currentColor)" /><path d="M38 36 H62 V32 H38 Z" /><rect x="44" y="22" width="12" height="10" fill="var(--studio-paper)" /><path d="M50 22 V32" fill="none" stroke="currentColor" strokeWidth="1" /><path d="M42 22 Q50 10 58 22 Z" /><path d="M50 10 V5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M47 88 V79 Q50 75 53 79 V88 Z" fill="var(--studio-paper)" /><path d="M10 50 Q13 47 16 50 Q19 47 22 50" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></>,
  // Spitzkoppe: granite arch and peaks
  arch: <><circle cx="80" cy="20" r="12" fill="var(--clip-accent, currentColor)" opacity=".3" /><path d="M0 70 Q14 40 30 56 Q40 30 60 50 Q76 34 100 62 V100 H0 Z" fill="var(--clip-accent, currentColor)" opacity=".45" /><path fillRule="evenodd" d="M0 100 V64 Q4 44 24 40 Q50 24 76 40 Q96 46 100 66 V100 Z M30 100 V74 Q30 54 50 54 Q70 54 70 74 V100 Z" /><path d="M24 40 Q50 24 76 40 Q62 33 50 35 Q36 33 24 40 Z" fill="var(--clip-accent, currentColor)" opacity=".6" /><path d="M12 60 L20 74 M86 58 L80 72 M40 38 L44 46" fill="none" stroke="var(--studio-paper)" strokeWidth="1" strokeLinecap="round" opacity=".4" /><path d="M0 93 Q20 88 42 93 T100 91 V100 H0 Z" fill="var(--clip-accent, currentColor)" opacity=".6" /></>,
  // Kolmanskop: sand-filled ghost-town house
  "ghost-house": <><circle cx="82" cy="20" r="9" fill="var(--clip-accent, currentColor)" opacity=".35" /><path d="M66 36 V22 H74 V42 Z" /><path d="M16 58 L50 30 L84 58 V90 H16 Z" /><path d="M8 60 L50 26 L92 60 L86 58 L50 32 L14 58 Z" fill="var(--clip-accent, currentColor)" opacity=".85" /><circle cx="50" cy="46" r="5" fill="var(--studio-paper)" /><rect x="24" y="62" width="14" height="16" fill="var(--studio-paper)" /><rect x="62" y="62" width="14" height="16" fill="var(--studio-paper)" /><path d="M31 62 V78 M24 70 H38 M62 66 L70 70 L66 78" fill="none" stroke="currentColor" strokeWidth="1.2" /><path d="M43 90 V70 Q50 64 57 70 V90 Z" fill="var(--studio-paper)" /><path d="M0 92 Q18 80 36 88 Q48 72 62 86 Q80 78 100 88 V100 H0 Z" fill="var(--clip-accent, currentColor)" opacity=".85" /><path d="M0 97 Q30 91 60 97 T100 95 V100 H0 Z" opacity=".5" /></>,
  // Damaraland: welwitschia, the oldest desert plant
  welwitschia: <><path d="M0 60 Q20 44 40 56 Q60 40 80 54 Q92 48 100 56 V100 H0 Z" fill="var(--clip-accent, currentColor)" opacity=".35" /><path d="M0 80 H100 V100 H0 Z" opacity=".25" /><path d="M6 92 H30 M44 90 H70 M78 94 H96" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity=".35" /><path d="M36 76 Q10 82 4 62 Q16 70 30 66 Z M64 76 Q90 82 96 62 Q84 70 70 66 Z" fill="var(--clip-accent, currentColor)" opacity=".85" /><path d="M34 72 Q14 58 10 42 Q26 54 38 66 Z M66 72 Q86 58 90 42 Q74 54 62 66 Z" /><path d="M46 66 Q40 46 52 34 Q50 52 56 66 Z" fill="var(--clip-accent, currentColor)" opacity=".7" /><path d="M30 82 Q30 66 50 64 Q70 66 70 82 Z" /></>,
  // Zambezi / Caprivi: baobab
  baobab: <><circle cx="50" cy="52" r="28" fill="var(--clip-accent, currentColor)" opacity=".3" /><path d="M0 88 Q50 82 100 88 V100 H0 Z" fill="var(--clip-accent, currentColor)" opacity=".7" /><path d="M34 90 Q40 72 38 54 Q36 46 42 40 H58 Q64 46 62 54 Q60 72 66 90 Z" /><path d="M42 42 L26 24 M42 42 L38 20 M46 40 L48 16 M54 40 L58 14 M58 42 L70 22 M58 42 L76 30 M26 24 L14 22 M26 24 L18 14 M38 20 L30 10 M70 22 L84 18 M76 30 L90 30 M58 14 L66 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /><path d="M42 56 V84 M50 54 V86 M58 56 V84" fill="none" stroke="var(--studio-paper)" strokeWidth="1" opacity=".3" /><path d="M14 44 Q17 41 20 44 Q23 41 26 44 M20 90 L22 82 L24 90 M72 90 L74 84 L77 90" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></>,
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

/** The sticker, watercolour and line art variants, split over three files by style. */
const styleArt = { ...styleStickers, ...styleWatercolours, ...styleLineArt } as Record<StyleClipartId, React.ReactNode>;

/** Every piece: Namibian places and wildlife (this file) plus the book-theme pack (ThemeClipart.tsx). */
// The colour wildlife stickers come last so they replace the one-colour animals of the same ids above.
const allArt: Record<ClipartId, React.ReactNode> = { ...art, ...themeArt, ...weddingArt, ...babyArt, ...birthdayArt, ...graduationArt, ...familyArt, ...travelArt, ...friendsArt, ...memorialArt, ...memoriesArt, ...styleArt, ...moreArt, ...artClipart, ...frameArt, ...stickerArt, ...plantArt, ...kidsArt };

export function NamibiaClipart({ id, className, style }: { id: ClipartId; className?: string; style?: React.CSSProperties }) {
  return <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" fill="currentColor" role="img" aria-hidden="true" className={className} style={style}>{id.startsWith("wc-") && <WatercolourDefs />}{allArt[id]}</svg>;
}
