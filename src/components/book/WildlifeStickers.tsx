import type { ReactNode } from "react";
import type { NamibiaClipartId } from "@/lib/book/studio";

const INK = "#3a2a22";
/** Sticker look: the whole outline gets a white edge, then the colour fill with a dark outline, then the details. */
const sticker = (d: string, fill: string, details: ReactNode) => <g transform="translate(7 7) scale(.86)">
  <path d={d} fill="#fff" stroke="#fff" strokeWidth="8" strokeLinejoin="round" /><path d={d} fill={fill} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />{details}
</g>;

/** Full-colour cartoon stickers (fixed colours). They replace the one-colour silhouettes of the same ids in NamibiaClipart.tsx. */
export const stickerArt: Partial<Record<NamibiaClipartId, ReactNode>> = {
  elephant: sticker("M14 40 Q14 22 40 22 Q66 22 76 36 Q88 38 88 56 L88 82 H78 L76 62 L66 62 L66 82 H54 L52 66 L34 66 L32 82 H20 L20 60 Q8 60 10 82 H4 Q0 44 14 40 Z", "#9aa3ad", <>
    <path d="M24 34 Q39 28 41 45 Q37 59 24 53 Z" fill="#7f8994" stroke={INK} strokeWidth="1.2" /><circle cx="17" cy="45" r="1.8" fill={INK} /><circle cx="21" cy="53" r="2.6" fill="#f4a6a0" opacity=".75" />
    <path d="M19 59 Q14 66 22 68" stroke="#fff8e6" strokeWidth="2.6" fill="none" strokeLinecap="round" /><path d="M21 80 h3 M27 80 h3 M55 80 h3 M61 80 h3 M79 80 h3" stroke="#f3ead8" strokeWidth="1.6" strokeLinecap="round" />
  </>),
  oryx: sticker("M22 52 Q24 40 40 40 H70 Q76 30 80 26 L82 28 Q80 34 78 42 Q84 46 82 52 L76 56 V86 H70 L68 62 H46 L42 86 H36 L34 62 Q24 62 22 52 Z M78 26 L66 4 L68 3 L80 24 Z M82 26 L76 4 L78 3 L84 25 Z M22 52 Q14 56 16 68 L18 68 Q18 58 24 56 Z", "#cfa97c", <>
    <path d="M78 26 L66 4 L68 3 L80 24 Z M82 26 L76 4 L78 3 L84 25 Z M22 52 Q14 56 16 68 L18 68 Q18 58 24 56 Z M36 57 H68.4 L68 61.2 H34.4 Z" fill={INK} />
    <path d="M71 43 H80.5 L79 53 H73 Z" fill="#fff" /><path d="M72.5 46.5 H80.6 L80 50 H73 Z" fill={INK} /><circle cx="77" cy="37" r="1.4" fill={INK} />
    <path d="M70.6 74 H75.2 V85.2 H70.8 Z M36.9 76 H42.6 L41.3 85.2 H36.6 Z" fill="#fbf4e6" />
  </>),
  flamingo: sticker("M44 12 Q56 8 58 20 Q60 32 48 40 Q66 38 72 50 Q74 60 60 64 Q46 64 40 54 Q36 44 48 36 Q54 30 52 22 Q50 16 44 18 Z M43 13 L30 22 L41 20 Z M53.6 64 L53.6 96 H56.4 L56.4 64 Z M56 78 L66 72 L67 74 L56 80 Z", "#f78fa7", <>
    <path d="M43 13 L30 22 L41 20 Z" fill="#fff5ea" stroke={INK} strokeWidth="1" /><path d="M36 17.5 L30 22 L37 20.6 Z" fill={INK} /><circle cx="47.5" cy="14.5" r="1.2" fill={INK} />
    <path d="M48 46 Q58 42 67 50 Q60 59 50 55 Z" fill="#e8587c" /><path d="M52 50 Q58 48 63 51" stroke="#fbc4d2" strokeWidth="1" fill="none" />
  </>),
  ostrich: sticker("M58 8 Q66 8 66 14 L72 16 L66 18 Q62 20 62 26 L60 46 Q78 46 82 60 Q80 70 66 70 H44 Q30 68 26 56 Q40 48 56 46 L56 24 Q52 14 58 8 Z M48 70 L44 94 H50 L54 70 Z M62 70 L66 94 H72 L66 70 Z", "#e6c0ad", <>
    <path d="M56 46 Q78 46 82 60 Q80 70 66 70 H44 Q30 68 26 56 Q40 48 56 46 Z" fill="#332d2d" stroke={INK} strokeWidth="1.2" /><path d="M34 57 Q46 52 60 54 Q70 55 76 60 Q66 63 52 62 Q40 62 34 57 Z" fill="#5a5252" />
    <path d="M26 56 Q22 50 28 48 Q34 50 36 56 Q32 62 26 60 Z" fill="#fff" stroke={INK} strokeWidth="1" /><path d="M66 13 L72 16 L66 18.4 Z" fill="#f0a23c" /><circle cx="60.5" cy="13" r="1.4" fill={INK} />
  </>),
  meerkat: sticker("M46 14 Q56 12 58 22 Q60 28 56 32 Q64 40 64 58 Q64 76 58 86 L62 92 H52 L50 86 H46 L44 92 H34 L38 86 Q32 74 34 56 Q34 40 42 32 Q38 26 40 20 Q42 15 46 14 Z M40 40 Q34 46 36 52 L40 48 Z M60 40 Q66 46 64 52 L60 48 Z M58 84 Q72 84 76 96 L72 96 Q68 88 58 88 Z", "#d8ab72", <>
    <path d="M42 44 Q50 40 58 44 Q60 60 56 74 Q50 78 44 74 Q40 60 42 44 Z" fill="#f5e3c2" /><ellipse cx="45.5" cy="21" rx="2.4" ry="2" fill={INK} /><ellipse cx="54" cy="21" rx="2.4" ry="2" fill={INK} />
    <circle cx="46" cy="20.5" r=".7" fill="#fff" /><circle cx="54.5" cy="20.5" r=".7" fill="#fff" /><ellipse cx="49.8" cy="26.5" rx="1.6" ry="1.2" fill={INK} /><path d="M70 90 Q74 92 76 96 L72 96 Z" fill={INK} />
  </>),
  cheetah: sticker("M10 48 Q14 40 24 42 L34 38 Q54 34 70 38 Q80 36 86 30 Q92 32 92 38 Q88 44 80 44 L76 50 L90 64 L86 68 L70 56 L56 56 L44 70 L40 66 L48 54 L32 54 L16 66 L12 62 L24 50 Q14 52 10 48 Z M86 30 L80 26 L84 34 Z M10 48 Q2 46 2 54 Q2 60 8 60 L8 56 Q6 52 10 52 Z", "#f0b74c", <>
    <path d="M34 51 H58 L54 54.6 H33 Z" fill="#fff3d6" /><g fill={INK}><circle cx="30" cy="44" r="1.6" /><circle cx="38" cy="42" r="1.8" /><circle cx="46" cy="40.5" r="1.8" /><circle cx="54" cy="40.5" r="1.8" /><circle cx="62" cy="41.5" r="1.8" /><circle cx="70" cy="42" r="1.6" /><circle cx="42" cy="47" r="1.5" /><circle cx="50" cy="46" r="1.5" /><circle cx="58" cy="46.5" r="1.5" /><circle cx="66" cy="47" r="1.4" /><circle cx="78" cy="56" r="1.2" /><circle cx="22" cy="55" r="1.2" /><circle cx="87" cy="35" r="1.2" /></g>
    <path d="M2 54 Q2 60 8 60 L8 56 Q5 56 5.2 53 Z" fill={INK} />
  </>),
  giraffe: sticker("M60 6 L64 4 L66 10 Q72 12 72 18 L64 20 L60 46 Q72 48 74 58 L74 94 H68 V70 H56 L54 94 H48 L46 70 Q36 70 34 60 L34 94 H28 V58 Q30 48 44 48 L54 46 L56 14 Q56 8 60 6 Z", "#f5cf72", <>
    <path d="M57.4 22 h4 v5 h-4z M56.6 31 h4.4 v5 h-4.4z M56 40 h4 v4 h-4z M38 52 h6 v6 h-6z M48 51 h6 v6 h-6z M60 51 h6 v6 h-6z M43 61 h6 v5 h-6z M54 60 h6 v6 h-6z M65 61 h6 v6 h-6z M29 62 h4 v6 h-4z M69 72 h4 v6 h-4z M49 73 h4 v6 h-4z M29 74 h4 v6 h-4z" fill="#a9682f" />
    <path d="M28.8 89 H33.2 V93.2 H28.8 Z M48.7 89 H53.6 L53.2 93.2 H48.4 Z M68.8 89 H73.2 V93.2 H68.8 Z" fill={INK} /><circle cx="65.5" cy="13.5" r="1.4" fill={INK} />
  </>),
  zebra: sticker("M18 46 Q20 36 32 36 H66 Q72 26 82 22 Q88 24 88 32 Q86 40 80 44 L78 54 V88 H72 L70 62 H44 L40 88 H34 L32 62 Q22 62 18 54 Z M82 22 L78 14 L84 20 Z M18 46 Q10 50 12 62 L14 62 Q14 54 20 52 Z", "#ffffff", <g fill={INK}>
    <path d="M26 37 L29 60 H32 L29.5 36.4 Z M36 36 L40 61 H43.4 L39.6 36 Z M46 36 L50 61 H53.4 L49.6 36 Z M56 36 L60 61 H63.4 L59.6 36 Z M66 37 L69.6 58 H72.6 L69.4 36 Z M73.4 29 L76 42 H78.6 L76 27.4 Z M72.4 66 h5.4 v2.6 h-5.2z M72.8 73 h5 v2.6 h-4.8z M35.4 72 h6.8 l-.4 2.6 h-6.6z M36.2 66 h7 l-.4 2.6 h-6.8z" />
    <path d="M66 30 Q70 23 78 21 L75 26 Q70 28 68.4 33 Z M84.5 31 Q88 30 88 32 Q87 37 83.6 40 Z M72.2 84 H78 V88 H72.4 Z M34.4 84 H40.8 L40.2 88 H34 Z" /><circle cx="81.5" cy="29" r="1.4" />
  </g>),
};
