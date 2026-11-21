import type { ReactNode } from "react";
import type { ArtClipartId } from "@/lib/book/studio";

/**
 * Original art on a 100x100 canvas.
 * - "wc-" pieces are watercolour landscapes in fixed colours: soft translucent washes inside a hand-torn
 *   wash shape, with wobbly edges from the shared filter in WatercolourDefs.
 * - "line-" pieces are line art drawn in the item colour, so the colour control still works on them.
 */
export const WatercolourDefs = () => <defs>
  <filter id="nmb-wc" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="4" /><feDisplacementMap in="SourceGraphic" scale="4" /></filter>
  <clipPath id="nmb-wc-clip"><path d="M8 30 Q6 12 26 10 Q50 4 74 9 Q94 10 93 32 Q97 55 92 74 Q90 92 68 91 Q46 96 26 91 Q6 92 8 70 Q3 50 8 30 Z" /></clipPath>
</defs>;

/** A watercolour scene: sky wash, a pale bloom where the paper shows through, then the painted layers. */
const wc = (sky: string, body: ReactNode) => <g filter="url(#nmb-wc)"><g clipPath="url(#nmb-wc-clip)">
  <rect width="100" height="100" fill={sky} />
  <ellipse cx="34" cy="20" rx="34" ry="9" fill="#fff" opacity=".3" /><ellipse cx="74" cy="32" rx="24" ry="6" fill="#fff" opacity=".22" />
  {body}
</g></g>;

const INK = "#3a2a22";
/** Small side-on oryx, about 30 wide and 30 tall, standing on y=30. */
const oryx = <g>
  <path d="M2 14 Q3 9 9 9 H21 Q23 6 25 4 L27 5 Q26 8 25 10 Q28 12 27 15 L24 16 V30 H22 L21 19 H11 L10 30 H8 L7 19 Q3 19 2 14 Z" fill="#c9a57c" />
  <path d="M25 4 L20 -8 M26.5 4 L24 -8" stroke={INK} strokeWidth="1" fill="none" strokeLinecap="round" />
  <path d="M9 16.5 H21 V18.5 H9 Z M24 11 H27.5 L27 14 H24 Z M2 14 Q-1 16 0 22 L1 22 Q1 17 3 16 Z" fill={INK} />
  <path d="M22 24 H24 V30 H22 Z M8.3 24 H10.6 L10 30 H8 Z" fill="#f6eee0" />
</g>;
/** Quiver tree about 26 wide and 40 tall, standing on y=40. */
const quiver = <g>
  <path d="M11 40 Q13 28 12 20 L5 11 L7 9.5 L13 16 L13 6 H15.5 L16 16 L21 9 L23 10.5 L17 20 Q16 30 18 40 Z" fill="#d2a24c" />
  <path d="M12.5 38 Q14 28 13.5 21" stroke="#9a6f2a" strokeWidth=".8" fill="none" opacity=".7" />
  <g fill="#6f9150"><circle cx="5.5" cy="9" r="4.5" /><circle cx="14" cy="5" r="5" /><circle cx="22.5" cy="9" r="4.5" /></g>
  <g fill="#a9c27a" opacity=".7"><circle cx="4.5" cy="7.5" r="2" /><circle cx="13" cy="3.5" r="2.2" /><circle cx="21.5" cy="7.5" r="2" /></g>
</g>;
/** Bare camelthorn about 24 wide and 34 tall, standing on y=34. */
const deadTree = <path d="M10 34 L11.5 16 L8 10 L3 2 L5 1 L9.5 7 L11 0 H13.5 L13 9 L18 4 L20 5.5 L15 13 L13.5 18 L15.5 34 Z" />;
/** Flat-topped camelthorn about 30 wide and 26 tall, standing on y=26. */
const acacia = <g><path d="M14 26 L15 14 L8 9 M15 14 L22 9" stroke="#6b4a2e" strokeWidth="1.6" fill="none" strokeLinecap="round" /><path d="M0 9 Q4 2 15 3 Q27 2 30 9 Q22 11 15 9.5 Q7 11 0 9 Z" fill="#7d9a55" /><path d="M4 7 Q10 4 16 5 Q10 7 4 7 Z" fill="#b5cb86" opacity=".7" /></g>;

export const artClipart: Record<ArtClipartId, ReactNode> = {
  // CC0 community artwork; source and license recorded in docs/clipart-sources.md.
  "open-african-safari": <image href="/clipart/openclipart/african-safari-scene.svg" x="0" y="8" width="100" height="84" preserveAspectRatio="xMidYMid meet" />,
  "open-family-trees": <image href="/clipart/openclipart/family-trees.svg" x="2" y="6" width="96" height="88" preserveAspectRatio="xMidYMid meet" />,
  "open-graduation-cap": <image href="/clipart/openclipart/graduation-cap.svg" x="2" y="6" width="96" height="88" preserveAspectRatio="xMidYMid meet" />,
  "open-birthday-cake": <image href="/clipart/openclipart/birthday-cake.svg" x="2" y="6" width="96" height="88" preserveAspectRatio="xMidYMid meet" />,
  // Sossusvlei / Deadvlei: red-orange dunes, an oryx on the pale clay and a quiver tree
  "wc-sossusvlei": wc("#f8d9b0", <>
    <rect width="100" height="34" fill="#9fc6dc" opacity=".55" /><circle cx="70" cy="24" r="8" fill="#fbe7a8" opacity=".9" />
    <path d="M0 62 Q22 30 44 44 Q58 52 100 40 V100 H0 Z" fill="#f0a35a" opacity=".85" />
    <path d="M0 74 L40 30 Q46 25 52 32 L92 78 Z" fill="#e8742f" /><path d="M46 28 Q50 26 52 32 L92 78 H58 Q44 52 46 28 Z" fill="#b8431f" opacity=".85" />
    <path d="M40 30 Q30 50 8 70" stroke="#f6b06a" strokeWidth="1.2" fill="none" opacity=".8" />
    <path d="M30 80 Q62 50 100 62 V100 H30 Z" fill="#d9572a" opacity=".9" /><path d="M62 58 Q82 54 100 62 V84 Q80 66 62 58 Z" fill="#9c3418" opacity=".55" />
    <path d="M0 78 Q30 70 60 76 T100 76 V100 H0 Z" fill="#f4e6cf" /><path d="M0 86 Q40 80 100 88 V100 H0 Z" fill="#e3cfae" opacity=".7" />
    <g transform="translate(10 44)">{quiver}</g><ellipse cx="24" cy="85" rx="12" ry="1.8" fill="#8a6a4a" opacity=".3" />
    <g transform="translate(54 53)">{oryx}</g><ellipse cx="69" cy="83.5" rx="13" ry="1.6" fill="#8a6a4a" opacity=".3" />
  </>),
  // Deadvlei: black camelthorns on white clay under an orange dune and a deep blue sky
  "wc-deadvlei": wc("#7fb2d6", <>
    <rect y="8" width="100" height="16" fill="#5d97c4" opacity=".5" />
    <path d="M0 58 Q30 22 60 34 Q80 40 100 28 V100 H0 Z" fill="#ec8a3c" /><path d="M48 31 Q80 40 100 28 V66 H62 Q50 48 48 31 Z" fill="#b9471f" opacity=".8" />
    <path d="M0 62 Q50 56 100 64 V100 H0 Z" fill="#f6efe2" /><path d="M0 80 Q50 74 100 82 V100 H0 Z" fill="#e6dac4" opacity=".7" />
    <path d="M14 72 l10 4 l-4 8 M52 74 l12 3 l6 9 M34 84 l10 -4 l8 6 M74 70 l10 5" stroke="#cdbfa6" strokeWidth=".7" fill="none" />
    <g fill="#35261f"><g transform="translate(16 44)">{deadTree}</g><g transform="translate(46 38) scale(1.25)">{deadTree}</g><g transform="translate(76 50) scale(.75)">{deadTree}</g></g>
    <g fill="#8a7a66" opacity=".35"><ellipse cx="34" cy="79" rx="10" ry="1.4" /><ellipse cx="68" cy="81.5" rx="12" ry="1.6" /><ellipse cx="88" cy="76" rx="6" ry="1" /></g>
  </>),
  // Etosha: elephant at a waterhole on the pale pan
  "wc-etosha": wc("#f6dfb6", <>
    <rect width="100" height="30" fill="#a9cfe0" opacity=".6" /><circle cx="26" cy="26" r="7" fill="#fbd98a" opacity=".9" />
    <path d="M0 46 Q50 40 100 46 V100 H0 Z" fill="#eef0e0" /><path d="M0 56 Q50 50 100 58 V100 H0 Z" fill="#d9c58c" opacity=".9" />
    <path d="M0 72 Q40 64 100 72 V100 H0 Z" fill="#c2a763" opacity=".75" />
    <ellipse cx="42" cy="80" rx="30" ry="6" fill="#6ea9c9" /><ellipse cx="38" cy="79" rx="16" ry="2" fill="#cfe6f0" opacity=".7" />
    <g transform="translate(64 30)">{acacia}</g>
    <g transform="translate(34 48)"><path d="M5 10 Q5 2 16 2 Q27 2 31 8 Q36 9 36 17 V28 H32 L31 19 H27 V28 H22 L21 21 H14 L13 28 H8 V18 Q3 18 4 28 H1.5 Q0 12 5 10 Z" fill="#8f98a3" /><path d="M9 6 Q16 5 16 13 Q14 19 9 16 Z" fill="#737d89" /><circle cx="6.5" cy="11" r=".8" fill={INK} /><path d="M6 17 Q4 20 7 21" stroke="#fff8e6" strokeWidth="1.1" fill="none" strokeLinecap="round" /></g>
    <ellipse cx="54" cy="76.5" rx="16" ry="1.6" fill="#6b5a3a" opacity=".35" />
  </>),
  // Fish River Canyon: layered walls and a winding river
  "wc-fish-river": wc("#f3d6b3", <>
    <rect width="100" height="26" fill="#b5d3e2" opacity=".6" />
    <path d="M0 30 H34 L40 38 H60 L66 30 H100 V100 H0 Z" fill="#d99a6a" /><path d="M0 44 H30 L38 52 H62 L70 44 H100 V100 H0 Z" fill="#c2714a" opacity=".9" />
    <path d="M0 60 H26 L36 68 H64 L74 60 H100 V100 H0 Z" fill="#9c4f3c" opacity=".9" /><path d="M0 76 H24 L36 84 H64 L76 76 H100 V100 H0 Z" fill="#6f3a3a" opacity=".85" />
    <path d="M0 36 H32 M68 36 H100 M0 52 H28 M72 52 H100 M0 68 H26 M74 68 H100" stroke="#f3d6b3" strokeWidth=".7" opacity=".6" />
    <path d="M46 100 Q58 90 48 80 Q40 72 52 64 Q58 58 50 52 L53 52 Q63 58 57 65 Q46 73 55 80 Q66 90 58 100 Z" fill="#4fa3a6" /><path d="M50 96 Q58 90 51 82" stroke="#cdeaea" strokeWidth=".8" fill="none" opacity=".7" />
  </>),
  // Skeleton Coast: rusting wreck in the fog where the desert meets the sea
  "wc-skeleton-coast": wc("#cfd8dc", <>
    <rect y="20" width="100" height="14" fill="#fff" opacity=".35" /><rect y="34" width="100" height="24" fill="#6f95a8" /><rect y="34" width="100" height="6" fill="#9db9c6" opacity=".7" />
    <path d="M0 52 Q14 48 28 52 T56 52 T84 52 T112 52 V60 H0 Z" fill="#e9f1f3" opacity=".8" />
    <path d="M0 60 Q40 54 100 62 V100 H0 Z" fill="#e7c98e" /><path d="M0 76 Q50 68 100 78 V100 H0 Z" fill="#cfa762" opacity=".8" />
    <g transform="rotate(-8 50 60)"><path d="M22 54 H80 L72 70 H32 Z" fill="#8a4b2a" /><path d="M24 57 H78 L77 60 H25 Z" fill="#5b2f1d" opacity=".7" /><path d="M48 54 V28 H51 V54 Z M36 54 V40 H38 V54 Z" fill="#5b2f1d" /><path d="M56 54 V44 H68 V54 Z" fill="#a8623a" /><path d="M36 62 v6 M44 62 v7 M52 62 v7 M60 62 v7 M68 62 v5" stroke="#5b2f1d" strokeWidth="1" opacity=".6" /></g>
    <path d="M14 70 Q40 64 86 72 V76 Q40 68 14 74 Z" fill="#cfa762" /><rect width="100" height="40" fill="#fff" opacity=".18" />
  </>),
  // Swakopmund: red-and-white lighthouse above the Atlantic
  "wc-swakopmund": wc("#bfe0ee", <>
    <circle cx="24" cy="24" r="7" fill="#fff3c4" opacity=".9" /><rect y="50" width="100" height="22" fill="#3f8fb0" /><rect y="50" width="100" height="5" fill="#8cc3d8" opacity=".7" />
    <path d="M0 64 Q12 60 24 64 T48 64 T72 64 T100 64 V70 H0 Z" fill="#eef7fa" opacity=".85" />
    <path d="M0 70 Q50 62 100 72 V100 H0 Z" fill="#edd6a4" /><path d="M0 84 Q50 76 100 86 V100 H0 Z" fill="#d9bb7e" opacity=".8" />
    <path d="M56 78 L59 34 H71 L74 78 Z" fill="#fbf6ee" /><path d="M58.3 44 H71.7 L72.4 54 H57.6 Z M57 64 H73 L73.7 74 H56.3 Z" fill="#d6402f" />
    <path d="M57 34 H73 V31 H57 Z" fill={INK} /><path d="M60 31 V24 Q65 18 70 24 V31 Z" fill="#f5c94e" /><path d="M60 24 Q65 18 70 24 Z" fill="#d6402f" />
    <path d="M10 78 H44 V80 H10 Z M14 80 V88 M24 80 V89 M34 80 V88" stroke="#7a5a3c" strokeWidth="1.4" fill="#7a5a3c" />
    <path d="M80 80 Q84 60 82 52" stroke="#7a5a3c" strokeWidth="1.6" fill="none" /><path d="M82 52 Q74 48 70 54 M82 52 Q78 44 72 46 M82 52 Q88 44 94 48 M82 52 Q90 50 93 56 M82 52 Q83 44 87 42" stroke="#4f8a4a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
  </>),
  // Spitzkoppe: granite peaks and the rock arch at sunset
  "wc-spitzkoppe": wc("#f9c98a", <>
    <rect width="100" height="22" fill="#e58a6a" opacity=".45" /><circle cx="50" cy="40" r="10" fill="#fff0b8" opacity=".9" />
    <path d="M0 70 L16 44 L26 54 L44 20 L54 40 L62 34 L78 58 L100 50 V100 H0 Z" fill="#c9703a" /><path d="M44 20 L54 40 L62 34 L78 58 L100 50 V100 H56 Q40 60 44 20 Z" fill="#8f4526" opacity=".6" />
    <path d="M0 78 Q50 68 100 78 V100 H0 Z" fill="#e2b06a" />
    <path d="M14 90 V68 Q14 44 42 42 Q72 42 74 68 V90 H60 V70 Q58 56 43 56 Q28 56 28 70 V90 Z" fill="#b5592c" /><path d="M42 42 Q72 42 74 68 V90 H60 V70 Q58 56 43 56 Z" fill="#7d391d" opacity=".55" />
    <path d="M18 62 Q22 50 34 46" stroke="#f0a868" strokeWidth="1.4" fill="none" opacity=".8" /><path d="M0 90 Q50 84 100 90 V100 H0 Z" fill="#c99450" opacity=".8" />
  </>),
  // Kolmanskop: abandoned diamond-town house filling with sand
  "wc-kolmanskop": wc("#bfdcea", <>
    <path d="M0 52 Q30 40 60 50 T100 46 V100 H0 Z" fill="#edcf96" opacity=".9" />
    <path d="M22 80 V42 L50 24 L78 42 V80 Z" fill="#e8dcc2" /><path d="M18 43 L50 21 L82 43 L78 46 L50 27 L22 46 Z" fill="#a5553a" />
    <path d="M50 27 L78 46 V80 H50 Z" fill="#c9b894" opacity=".55" />
    <g fill="#4a6470"><rect x="30" y="50" width="11" height="14" /><rect x="60" y="50" width="11" height="14" /><rect x="44" y="58" width="12" height="22" /><circle cx="50" cy="38" r="3.5" /></g>
    <path d="M35.5 50 V64 M30 57 H41 M65.5 50 V64 M60 57 H71" stroke="#e8dcc2" strokeWidth=".8" />
    <path d="M44 80 Q48 66 56 70 V80 Z" fill="#e0bb78" /><path d="M0 84 Q20 66 40 76 Q60 84 76 70 Q90 62 100 72 V100 H0 Z" fill="#e6c382" /><path d="M0 92 Q50 80 100 90 V100 H0 Z" fill="#cfa55e" opacity=".8" />
  </>),
  // Damaraland: red table mountains with a welwitschia in the gravel
  "wc-damaraland": wc("#f5dcc0", <>
    <rect width="100" height="26" fill="#a8cbe0" opacity=".55" />
    <path d="M0 56 L10 40 H40 L48 52 L56 34 H84 L100 54 V100 H0 Z" fill="#b5533a" /><path d="M10 40 H40 L41.5 43 H8 Z M56 34 H84 L86 37 H54.6 Z" fill="#e58a5a" opacity=".8" />
    <path d="M48 52 L56 34 L60 60 H44 Z M84 34 L100 54 V62 H80 Z" fill="#7d2f26" opacity=".5" />
    <path d="M0 60 Q50 52 100 62 V100 H0 Z" fill="#dfa868" /><path d="M0 78 Q50 70 100 80 V100 H0 Z" fill="#c98a4c" opacity=".8" />
    <g fill="#8a5a36" opacity=".6"><circle cx="16" cy="70" r="1.4" /><circle cx="84" cy="74" r="1.6" /><circle cx="70" cy="88" r="1.2" /><circle cx="24" cy="90" r="1.4" /></g>
    <path d="M50 84 Q26 86 14 74 Q32 72 50 80 Q68 72 86 74 Q74 86 50 84 Z" fill="#5f8a55" /><path d="M50 80 Q34 66 20 64 Q40 60 50 76 Q60 60 80 64 Q66 66 50 80 Z" fill="#86ad6c" />
    <ellipse cx="50" cy="80" rx="4" ry="2.4" fill="#a5623a" />
  </>),
  // Zambezi: baobab on the green bank of the river at sunset
  "wc-zambezi": wc("#fbd08a", <>
    <rect width="100" height="20" fill="#f08a5a" opacity=".5" /><circle cx="70" cy="42" r="9" fill="#fff0b0" opacity=".95" />
    <path d="M0 50 Q20 42 40 48 T80 46 L100 48 V60 H0 Z" fill="#4f7a4a" opacity=".85" />
    <rect y="56" width="100" height="26" fill="#5fa0b5" /><path d="M56 60 H84 M60 65 H80 M64 70 H78" stroke="#fff0b0" strokeWidth="1.4" opacity=".75" strokeLinecap="round" />
    <path d="M0 76 Q30 66 60 78 Q80 86 100 80 V100 H0 Z" fill="#5f8f4a" /><path d="M0 90 Q50 80 100 92 V100 H0 Z" fill="#46733a" opacity=".8" />
    <path d="M20 84 Q25 62 22 48 Q12 44 6 34 L10 31 L20 38 L22 26 H27 L29 40 L36 28 L41 30 L36 44 L46 36 L50 40 L38 50 Q36 64 42 84 Z" fill="#8a6a55" /><path d="M30 50 Q30 66 34 84 H42 Q36 64 38 50 Z" fill="#5f4638" opacity=".5" />
    <g fill="#6f9a4a"><circle cx="7" cy="31" r="5" /><circle cx="24" cy="23" r="6" /><circle cx="40" cy="27" r="5" /><circle cx="50" cy="38" r="4" /></g>
  </>),
  "line-oryx": <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M40 40 L30 4 M60 40 L70 4" /><path d="M40 40 Q50 36 60 40 L64 56 Q62 76 56 88 Q50 94 44 88 Q38 76 36 56 Z" />
    <path d="M38 46 Q26 40 18 46 Q24 54 36 54 M62 46 Q74 40 82 46 Q76 54 64 54" /><path d="M43 52 Q46 66 44 78 M57 52 Q54 66 56 78 M42 60 H58" /><path d="M46 86 Q50 88 54 86" />
    <circle cx="41.5" cy="58" r="1" /><circle cx="58.5" cy="58" r="1" />
  </g>,
  "line-quiver-tree": <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M42 94 Q46 70 44 54 L26 34 M58 94 Q54 70 56 54 L74 34 M50 50 V28 M44 54 Q50 58 56 54 M14 94 H86" />
    <path d="M26 34 L14 30 M26 34 L18 22 M26 34 L28 20 M26 34 L36 26 M50 28 L40 18 M50 28 L46 12 M50 28 L54 12 M50 28 L60 18 M74 34 L64 26 M74 34 L72 20 M74 34 L82 22 M74 34 L86 30" />
  </g>,
  "line-acacia": <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M46 94 Q50 70 48 50 L30 36 M54 94 Q52 70 54 52 L72 36 M50 48 V34 M18 94 H82" /><path d="M8 36 Q14 18 50 20 Q86 18 92 36 Q72 40 50 34 Q28 40 8 36 Z" /><path d="M24 30 Q36 26 46 28 M58 27 Q68 26 78 31" />
  </g>,
  "line-dunes": <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="72" cy="26" r="10" /><path d="M4 76 L38 36 Q44 30 50 38 L84 78 M44 34 Q38 54 46 78 M30 82 Q62 50 96 70 M4 90 Q50 82 96 90" />
  </g>,
  "line-sunburst": <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <circle cx="50" cy="50" r="15" /><circle cx="50" cy="50" r="9" strokeWidth="1.2" /><path d="M50 8 V26 M50 74 V92 M8 50 H26 M74 50 H92 M20.3 20.3 L33 33 M67 67 L79.7 79.7 M79.7 20.3 L67 33 M33 67 L20.3 79.7" /><path d="M34 11 L39 25 M66 11 L61 25 M34 89 L39 75 M66 89 L61 75 M11 34 L25 39 M11 66 L25 61 M89 34 L75 39 M89 66 L75 61" strokeWidth="1.2" />
  </g>,
  "line-flourish": <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 54 Q16 38 28 50 T50 50 T72 50 T96 46" /><path d="M14 62 Q24 54 34 60 T54 60 T74 60 T88 58" strokeWidth="1.2" /><circle cx="50" cy="36" r="4" /><path d="M50 26 V22 M40 36 H36 M60 36 H64 M43 29 L40 26 M57 29 L60 26" strokeWidth="1.2" />
  </g>,
  "line-corner": <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 92 V8 H92" /><path d="M18 80 V18 H80" strokeWidth="1.2" /><path d="M18 18 Q44 26 48 48 Q26 44 18 18 Z" /><path d="M18 18 L40 40 M52 18 Q58 24 52 30 Q46 24 52 18 Z M18 52 Q24 58 30 52 Q24 46 18 52 Z" strokeWidth="1.2" />
  </g>,
};
