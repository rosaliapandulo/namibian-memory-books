import type { ReactNode } from "react";
import type { FriendsClipartId } from "@/lib/book/studio";
import { ACC, HEART, PAPER } from "./ThemeClipart";

/**
 * More original friends and fun clip art, drawn on a 100x100 canvas in the same two-tone style as the
 * other theme pieces: main shapes use the item colour, lighter shapes use the second colour, cut-outs use paper.
 */
/** One beer mug facing up, drawn in a 100x100 box before it is tilted. */
const mug = (body: string, foam: string) => (
  <>
    <path d="M50 42 H58 Q64 42 64 52 V62 Q64 72 54 72 H50" fill="none" stroke={body} strokeWidth="5.5" strokeLinecap="round" />
    <rect x="14" y="32" width="36" height="52" rx="6" fill={body} />
    <path d="M12 34 Q14 18 25 22 Q30 12 40 20 Q50 16 52 34Z" fill={foam} />
    <path d="M21 46 V72 M31 46 V72" fill="none" stroke={PAPER} strokeWidth="2.4" strokeLinecap="round" opacity=".7" />
  </>
);

export const friendsArt: Record<FriendsClipartId, ReactNode> = {
  "frd-pizza": <><path d="M6 26 Q50 4 94 26 L50 96Z" fill={ACC} /><path d="M15 35 Q50 18 85 35 L50 86Z" /><circle cx="38" cy="44" r="6.5" fill={ACC} /><circle cx="62" cy="46" r="6.5" fill={ACC} /><circle cx="50" cy="64" r="6" fill={ACC} /><circle cx="46" cy="74" r="2" fill={PAPER} /><circle cx="26" cy="27" r="1.6" fill={PAPER} /><circle cx="42" cy="22" r="1.6" fill={PAPER} /><circle cx="58" cy="22" r="1.6" fill={PAPER} /><circle cx="74" cy="27" r="1.6" fill={PAPER} /><circle cx="38" cy="44" r="2" fill={PAPER} /><circle cx="62" cy="46" r="2" fill={PAPER} /></>,

  "frd-headphones": <><path d="M18 58 V46 Q18 14 50 14 Q82 14 82 46 V58" fill="none" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" /><rect x="8" y="52" width="20" height="34" rx="9" fill={ACC} /><rect x="72" y="52" width="20" height="34" rx="9" fill={ACC} /><rect x="24" y="56" width="9" height="26" rx="4.5" /><rect x="67" y="56" width="9" height="26" rx="4.5" /></>,

  "frd-notes": <><ellipse cx="26" cy="76" rx="14" ry="10" transform="rotate(-20 26 76)" /><ellipse cx="70" cy="66" rx="14" ry="10" transform="rotate(-20 70 66)" /><rect x="35" y="22" width="5.5" height="54" /><rect x="79" y="12" width="5.5" height="54" /><path d="M35 22 L84.5 10 V26 L35 38Z" fill={ACC} /></>,

  "frd-cheers": <><g transform="translate(33 60) rotate(14) scale(-.86 .86) translate(-32 -58)">{mug("currentColor", ACC)}</g><g transform="translate(67 60) rotate(-14) scale(.86 .86) translate(-32 -58)">{mug(ACC, "currentColor")}</g><path d="M50 20 V7 M40 24 L33 15 M60 24 L67 15" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" /></>,

  "frd-controller": <><path d="M26 34 H74 Q96 34 94 62 Q92 82 78 82 Q68 82 64 70 H36 Q32 82 22 82 Q8 82 6 62 Q4 34 26 34Z" /><rect x="20" y="25" width="18" height="7" rx="3.5" fill={ACC} /><rect x="62" y="25" width="18" height="7" rx="3.5" fill={ACC} /><path d="M25 54 H39 M32 47 V61" fill="none" stroke={PAPER} strokeWidth="4.6" strokeLinecap="round" /><circle cx="72" cy="46" r="4.6" fill={ACC} /><circle cx="82" cy="54" r="4.6" fill={ACC} /><circle cx="72" cy="62" r="4.6" fill={ACC} /><circle cx="62" cy="54" r="4.6" fill={ACC} /></>,

  "frd-pals": <><circle cx="30" cy="26" r="10" /><rect x="18" y="39" width="24" height="52" rx="12" /><circle cx="70" cy="32" r="10" fill={ACC} /><rect x="58" y="45" width="24" height="46" rx="12" fill={ACC} /><path d="M38 50 Q56 42 78 54" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" /><path d="M62 60 Q52 66 38 60" fill="none" stroke={ACC} strokeWidth="6" strokeLinecap="round" /><g transform="translate(39 3) scale(.22)"><path d={HEART} fill={ACC} /></g></>,

  "frd-phone": <><rect x="26" y="6" width="48" height="88" rx="10" /><rect x="32" y="17" width="36" height="62" rx="3" fill={PAPER} /><g transform="translate(35 29) scale(.3)"><path d={HEART} fill={ACC} /></g><rect x="36" y="62" width="24" height="9" rx="4.5" fill={ACC} /><rect x="42" y="10" width="16" height="3" rx="1.5" fill={PAPER} /><circle cx="50" cy="87" r="3.2" fill={PAPER} /></>,

  "frd-popcorn": <><circle cx="30" cy="38" r="10.5" /><circle cx="44" cy="28" r="11.5" fill={ACC} /><circle cx="60" cy="27" r="11.5" /><circle cx="72" cy="38" r="10.5" fill={ACC} /><circle cx="50" cy="40" r="10.5" /><path d="M22 48 H78 L70 94 H30Z" /><path d="M31.3 48 H40.7 L43.3 94 H36.7Z M50 48 H59.3 L56.7 94 H50Z M68.7 48 H78 L70 94 H63.3Z" fill={ACC} /></>,

  "frd-skateboard": <><path d="M6 34 Q10 50 24 50 H76 Q90 50 94 34" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" /><path d="M28 50 H72" fill="none" stroke={PAPER} strokeWidth="1.8" /><rect x="22" y="56" width="10" height="5" rx="2" /><rect x="68" y="56" width="10" height="5" rx="2" /><circle cx="27" cy="72" r="10" fill={ACC} /><circle cx="73" cy="72" r="10" fill={ACC} /><circle cx="27" cy="72" r="3.6" fill={PAPER} /><circle cx="73" cy="72" r="3.6" fill={PAPER} /></>,

  "frd-dice": <><g transform="rotate(-12 31 51)"><rect x="10" y="30" width="42" height="42" rx="8" /><circle cx="20" cy="40" r="3.6" fill={PAPER} /><circle cx="42" cy="40" r="3.6" fill={PAPER} /><circle cx="31" cy="51" r="3.6" fill={PAPER} /><circle cx="20" cy="62" r="3.6" fill={PAPER} /><circle cx="42" cy="62" r="3.6" fill={PAPER} /></g><g transform="rotate(14 70 64)"><rect x="50" y="44" width="40" height="40" rx="8" fill={ACC} /><circle cx="60" cy="54" r="3.6" fill={PAPER} /><circle cx="70" cy="64" r="3.6" fill={PAPER} /><circle cx="80" cy="74" r="3.6" fill={PAPER} /></g></>,
};
