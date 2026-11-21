import type { ReactNode } from "react";
import type { StyleClipartId } from "@/lib/book/studio";

/**
 * Watercolour objects in fixed colours: soft translucent washes with wobbly edges from the shared filter in
 * WatercolourDefs (drawn automatically for every "wc-" piece), a pale bloom behind and lighter highlights on top.
 */
const wcObj = (wash: string, body: ReactNode) => <g filter="url(#nmb-wc)">
  <ellipse cx="50" cy="52" rx="42" ry="40" fill={wash} opacity=".16" />
  {body}
</g>;
const HEART = "M50 86 C14 60 14 28 34 24 C42 22 48 26 50 32 C52 26 58 22 66 24 C86 28 86 60 50 86Z";

export const styleWatercolours: Partial<Record<StyleClipartId, ReactNode>> = {
  "wc-wed-bouquet": wcObj("#f4b6c8", <>
    <path d="M50 96 L34 62 M50 96 L50 56 M50 96 L66 62" stroke="#6f9150" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".85" />
    <path d="M30 56 Q14 52 12 40 Q26 42 34 52Z M70 56 Q86 52 88 40 Q74 42 66 52Z" fill="#8fb36b" opacity=".75" />
    <circle cx="32" cy="42" r="13" fill="#f4a3b8" opacity=".75" /><circle cx="68" cy="42" r="13" fill="#f9c6a8" opacity=".75" /><circle cx="50" cy="30" r="15" fill="#f08aa6" opacity=".78" /><circle cx="50" cy="52" r="11" fill="#fbe3ea" opacity=".85" />
    <circle cx="50" cy="30" r="5" fill="#fbe3ea" opacity=".8" /><circle cx="32" cy="42" r="4" fill="#fff" opacity=".6" /><circle cx="68" cy="42" r="4" fill="#fff" opacity=".6" />
    <path d="M40 80 H60 L57 93 H43Z" fill="#c9d8e8" opacity=".85" /></>),
  "wc-wed-dove": wcObj("#9fb4c7", <>
    <path d="M8 78 Q22 66 36 62 Q52 58 62 48 Q66 40 66 32 Q66 22 76 20 Q86 20 86 29 L95 33 L85 36 Q84 44 76 54 Q62 72 44 76 Q24 84 8 78Z" fill="#a9bdd0" opacity=".8" />
    <path d="M34 64 Q34 34 62 10 Q66 32 56 50 Q48 60 34 64Z" fill="#e9eff6" opacity=".9" /><path d="M8 78 Q16 74 26 74 Q18 84 6 86Z" fill="#c6d3e0" opacity=".8" />
    <path d="M86 29 L95 33 L85 36Z" fill="#f2b68a" opacity=".9" /><circle cx="77" cy="27" r="2" fill="#4a5568" /><path d="M64 66 Q56 80 46 90 M58 62 Q52 76 44 84" stroke="#8fb36b" strokeWidth="2" fill="none" opacity=".7" strokeLinecap="round" /></>),

  "wc-baby-moon": wcObj("#cfc2ec", <>
    <path d="M52.5 14.6 A36 36 0 1 0 78.2 66 A29 29 0 0 1 52.5 14.6Z" fill="#f5d77a" opacity=".85" /><path d="M30 30 Q24 48 34 68 Q22 56 24 38Z" fill="#fff3c2" opacity=".6" />
    <path d="M76 30 Q76 40 86 41 Q76 42 76 52 Q76 42 66 41 Q76 40 76 30Z" fill="#b9a7e6" opacity=".85" /><path d="M86 62 Q86 66 90 67 Q86 68 86 72 Q86 68 82 67 Q86 66 86 62Z" fill="#c9b9ee" opacity=".85" /><circle cx="64" cy="78" r="2.6" fill="#b9a7e6" opacity=".8" /></>),
  "wc-baby-rattle": wcObj("#f7c3cf", <>
    <rect x="45" y="50" width="10" height="38" rx="5" fill="#e9b88f" opacity=".85" /><circle cx="50" cy="94" r="5" fill="none" stroke="#e9b88f" strokeWidth="3" opacity=".85" />
    <circle cx="50" cy="30" r="23" fill="#f7a8bd" opacity=".8" /><path d="M30 18 Q50 34 70 18 L73 27 Q50 44 27 27Z" fill="#fde1a8" opacity=".85" /><path d="M32 38 Q50 50 68 38" stroke="#9ed0e6" strokeWidth="5" fill="none" opacity=".8" strokeLinecap="round" />
    <circle cx="40" cy="22" r="5" fill="#fff" opacity=".55" /></>),

  "wc-bday-gift": wcObj("#c9b9ee", <>
    <rect x="18" y="46" width="64" height="42" rx="3" fill="#a994e0" opacity=".78" /><rect x="12" y="32" width="76" height="16" rx="3" fill="#bfaef0" opacity=".85" /><rect x="44" y="32" width="12" height="56" fill="#f6b8c8" opacity=".85" />
    <path d="M50 32 C30 4 8 22 34 32Z M50 32 C70 4 92 22 66 32Z" fill="#f08aa6" opacity=".8" /><circle cx="26" cy="60" r="3" fill="#fff" opacity=".55" /><circle cx="72" cy="72" r="3" fill="#fff" opacity=".55" /><circle cx="30" cy="78" r="2.4" fill="#fff" opacity=".55" /></>),
  "wc-bday-cupcake": wcObj("#f6c1d3", <>
    <path d="M20 56 H80 L72 90 H28Z" fill="#e8b08a" opacity=".85" /><path d="M30 56 L34 90 M42 56 L44 90 M54 56 L54 90 M66 56 L64 90" stroke="#fff" strokeWidth="2" opacity=".5" />
    <path d="M16 56 Q14 40 30 36 Q30 22 46 20 Q60 12 70 26 Q86 28 84 44 Q88 52 84 56Z" fill="#f59fba" opacity=".85" /><path d="M30 44 Q44 36 58 42" stroke="#fff" strokeWidth="3" fill="none" opacity=".55" strokeLinecap="round" />
    <circle cx="50" cy="12" r="6" fill="#e5566e" opacity=".85" /><circle cx="36" cy="30" r="2" fill="#fdd" /><circle cx="64" cy="34" r="2" fill="#bfe6f5" /><circle cx="52" cy="26" r="2" fill="#fff6c8" /></>),

  "wc-grad-books": wcObj("#a8c7e0", <>
    <rect x="14" y="68" width="72" height="20" rx="2" fill="#7fa6cf" opacity=".85" /><rect x="22" y="46" width="60" height="20" rx="2" fill="#f2b88a" opacity=".85" /><rect x="28" y="24" width="48" height="20" rx="2" fill="#9ccf9a" opacity=".85" />
    <path d="M24 74 H76 M30 52 H72 M34 30 H70" stroke="#fff" strokeWidth="2.4" opacity=".7" /><path d="M58 24 V8 L66 14 L74 8 V24Z" fill="#e5566e" opacity=".85" /></>),
  "wc-grad-diploma": wcObj("#f2dba0", <>
    <rect x="16" y="32" width="68" height="36" rx="3" fill="#fbefc9" opacity=".92" /><ellipse cx="16" cy="50" rx="7" ry="18" fill="#e9c97e" opacity=".85" /><ellipse cx="84" cy="50" rx="7" ry="18" fill="#e9c97e" opacity=".85" />
    <path d="M24 42 H60 M24 50 H52" stroke="#a7885a" strokeWidth="2.4" opacity=".7" strokeLinecap="round" /><path d="M63 62 L61 78 L68 73 L75 78 L73 62Z" fill="#e5566e" opacity=".85" /><circle cx="68" cy="56" r="8" fill="#d94a3d" opacity=".85" /></>),

  "wc-fam-tree": wcObj("#cfe3b4", <>
    <path d="M44 92 L47 52 H53 L56 92Z" fill="#a67c52" opacity=".88" /><path d="M47 62 L36 50 M53 66 L66 52" stroke="#a67c52" strokeWidth="3" fill="none" opacity=".85" strokeLinecap="round" />
    <circle cx="50" cy="32" r="22" fill="#8fb36b" opacity=".78" /><circle cx="30" cy="46" r="15" fill="#b7d38c" opacity=".78" /><circle cx="70" cy="46" r="15" fill="#a3c97d" opacity=".78" />
    <g transform="translate(40 22) scale(.2)"><path d={HEART} fill="#f08aa6" opacity=".9" /></g><g transform="translate(22 40) scale(.14)"><path d={HEART} fill="#f08aa6" opacity=".85" /></g><g transform="translate(66 40) scale(.14)"><path d={HEART} fill="#f08aa6" opacity=".85" /></g>
    <ellipse cx="50" cy="92" rx="30" ry="4" fill="#8fb36b" opacity=".5" /></>),
  "wc-fam-kite": wcObj("#bfe0f2", <>
    <path d="M50 6 L82 38 L50 70 L18 38Z" fill="#f08aa6" opacity=".6" /><path d="M50 6 L82 38 H50Z" fill="#f2c14e" opacity=".75" /><path d="M50 38 H18 L50 70Z" fill="#6fb3d6" opacity=".75" /><path d="M50 38 H82 L50 70Z" fill="#9ccf9a" opacity=".7" />
    <path d="M50 70 Q36 78 50 86 T50 98" stroke="#6b7fa8" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".8" /><path d="M40 78 L48 80 L42 86Z M56 88 L50 90 L56 96Z" fill="#f08aa6" opacity=".8" /></>),

  "wc-trv-compass": wcObj("#e8d6b0", <>
    <circle cx="50" cy="58" r="38" fill="#c9a06a" opacity=".78" /><circle cx="50" cy="58" r="31" fill="#fbf1d6" opacity=".92" /><circle cx="50" cy="10" r="6" fill="none" stroke="#c9a06a" strokeWidth="4" opacity=".85" />
    <path d="M50 32 L60 58 H40Z" fill="#d94a3d" opacity=".8" /><path d="M50 84 L60 58 H40Z" fill="#5f87b3" opacity=".8" /><circle cx="50" cy="58" r="3.4" fill="#fff" opacity=".9" /><path d="M50 30 V37 M50 79 V86 M22 58 H29 M71 58 H78" stroke="#a7885a" strokeWidth="2.4" opacity=".7" strokeLinecap="round" /></>),
  "wc-trv-balloon": wcObj("#cfe3f4", <>
    <path d="M50 8 C20 8 14 38 28 56 L40 70 H60 L72 56 C86 38 80 8 50 8Z" fill="#f08aa6" opacity=".72" /><path d="M50 8 C36 14 36 54 44 70 H56 C64 54 64 14 50 8Z" fill="#f2c14e" opacity=".75" /><path d="M24 40 Q50 50 76 40" stroke="#fff" strokeWidth="3" fill="none" opacity=".6" />
    <path d="M40 70 L44 84 M60 70 L56 84" stroke="#a67c52" strokeWidth="2" opacity=".85" /><rect x="40" y="84" width="20" height="12" rx="2" fill="#c9a06a" opacity=".88" /></>),

  "wc-frd-headphones": wcObj("#c9d8f2", <>
    <path d="M18 58 V46 Q18 14 50 14 Q82 14 82 46 V58" fill="none" stroke="#6b7fa8" strokeWidth="6.5" strokeLinecap="round" opacity=".85" />
    <rect x="8" y="52" width="20" height="34" rx="9" fill="#f08aa6" opacity=".78" /><rect x="72" y="52" width="20" height="34" rx="9" fill="#f08aa6" opacity=".78" /><rect x="24" y="56" width="9" height="26" rx="4.5" fill="#f7c3cf" opacity=".85" /><rect x="67" y="56" width="9" height="26" rx="4.5" fill="#f7c3cf" opacity=".85" /></>),
  "wc-frd-coffee": wcObj("#e5cdb4", <>
    <path d="M14 42 H58 V78 Q58 90 46 90 H26 Q14 90 14 78Z" fill="#c98b57" opacity=".82" /><path d="M58 50 H66 Q76 50 76 62 Q76 74 66 74 H58" fill="none" stroke="#c98b57" strokeWidth="6" opacity=".82" />
    <path d="M24 70 Q36 80 48 70" stroke="#fff" strokeWidth="3" fill="none" opacity=".55" strokeLinecap="round" /><path d="M26 32 Q22 24 26 16 M38 32 Q34 24 38 16 M50 32 Q46 24 50 16" fill="none" stroke="#b9a7a0" strokeWidth="3.4" strokeLinecap="round" opacity=".7" />
    <g transform="translate(26 50) scale(.26)"><path d={HEART} fill="#f08aa6" opacity=".9" /></g></>),

  "wc-mrl-lily": wcObj("#dfe8f4", <>
    <path d="M50 60 Q54 80 48 98" fill="none" stroke="#6f9150" strokeWidth="4.5" strokeLinecap="round" opacity=".85" /><path d="M50 84 Q74 74 84 56 Q76 90 50 92Z" fill="#8fb36b" opacity=".75" /><path d="M49 88 Q28 82 18 68 Q26 94 48 96Z" fill="#a3c97d" opacity=".75" />
    <path d="M16 20 Q42 24 50 62 Q20 54 16 20Z" fill="#d6c2ec" opacity=".9" /><path d="M84 20 Q58 24 50 62 Q80 54 84 20Z" fill="#cbb4e6" opacity=".9" /><path d="M50 6 Q66 34 50 62 Q34 34 50 6Z" fill="#ebe0f6" opacity=".95" />
    <path d="M50 58 V34 M50 58 L41 40 M50 58 L59 40" stroke="#f2c14e" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".9" /><circle cx="50" cy="34" r="2.4" fill="#e9a23c" opacity=".9" /></>),
  "wc-mrl-feather": wcObj("#d7e0ee", <>
    <path d="M78 8 C34 14 18 48 20 90 C30 72 40 64 58 56 C82 46 90 28 78 8Z" fill="#7f9bc4" opacity=".82" /><path d="M58 56 C82 46 90 28 78 8 C86 32 76 46 58 56Z" fill="#a9bfdf" opacity=".85" />
    <path d="M24 90 C40 56 62 34 78 12" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".85" /><path d="M36 66 L28 60 M46 54 L40 46 M56 44 L54 34" stroke="#fff" strokeWidth="1.6" opacity=".7" strokeLinecap="round" /></>),

  "wc-mem-locket": wcObj("#f4c3cf", <>
    <path d="M22 4 Q32 28 50 38 Q68 28 78 4" fill="none" stroke="#c9a06a" strokeWidth="3" strokeLinecap="round" opacity=".85" />
    <g transform="translate(10 22) scale(.8)"><path d={HEART} fill="#e9b24a" opacity=".82" /></g><circle cx="50" cy="37" r="4.5" fill="#c9a06a" opacity=".9" />
    <g transform="translate(22 33.8) scale(.56)"><path d={HEART} fill="#fbefd2" opacity=".92" /></g><g transform="translate(35 47.8) scale(.3)"><path d={HEART} fill="#f08aa6" opacity=".9" /></g></>),
  "wc-mem-postcard": wcObj("#bfe0f2", <>
    <rect x="6" y="20" width="88" height="60" rx="4" fill="#fbf1d6" opacity=".95" /><rect x="12" y="26" width="38" height="48" rx="2" fill="#bfe0f2" opacity=".85" /><path d="M12 74 L24 52 L32 62 L40 48 L50 74Z" fill="#8fb36b" opacity=".8" /><circle cx="38" cy="36" r="4.5" fill="#f2c14e" opacity=".9" />
    <rect x="70" y="27" width="18" height="21" rx="2" fill="#f08aa6" opacity=".75" /><path d="M62 58 H88 M62 66 H82" stroke="#a7885a" strokeWidth="2.4" opacity=".7" strokeLinecap="round" /><path d="M56 30 V70" stroke="#a7885a" strokeWidth="1.4" strokeDasharray="3 3" opacity=".6" /></>),
};
