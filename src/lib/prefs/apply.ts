import { LEGACY_THEME_KEY, PREFS_KEY, type Prefs } from "./prefs";

/** The print file page must stay white at full size, so no preference touches it. */
export const isThemedPath = (path: string) => !/^\/print(\/|$)/.test(path);

export const ROOT_ATTRS = ["data-theme", "data-text", "data-contrast", "data-motion", "data-readable", "data-underline"] as const;
export type RootAttr = (typeof ROOT_ATTRS)[number];
export interface RootState {
  /** Whether the html element carries the "dark" class (Tailwind's dark variant keys off it). */
  dark: boolean;
  attrs: Record<RootAttr, string | null>;
}

/** Pure: turns preferences into what the html element should carry. */
export function prefsToAttrs(p: Prefs, env: { systemDark: boolean; themed: boolean }): RootState {
  if (!env.themed) {
    return { dark: false, attrs: Object.fromEntries(ROOT_ATTRS.map((a) => [a, null])) as RootState["attrs"] };
  }
  const dark = p.theme === "dark" || (p.theme === "system" && env.systemDark);
  return {
    dark,
    attrs: {
      "data-theme": dark ? "dark" : "light",
      "data-text": p.textScale === 100 ? null : String(p.textScale),
      "data-contrast": p.contrast === "high" ? "high" : null,
      "data-motion": p.reduceMotion === "on" ? "reduce" : null,
      "data-readable": p.readableFont ? "on" : null,
      "data-underline": p.underlineLinks ? "on" : null,
    },
  };
}

export function applyToRoot(el: Element, s: RootState): void {
  el.classList.toggle("dark", s.dark);
  for (const a of ROOT_ATTRS) {
    const v = s.attrs[a];
    if (v === null) el.removeAttribute(a);
    else if (el.getAttribute(a) !== v) el.setAttribute(a, v);
  }
}

/**
 * Inline script that runs in the head before first paint, so a saved choice never flashes.
 * Same rules as prefsToAttrs (apply.test.ts checks they agree). Falls back to the old nmb-theme key.
 */
export const PREFS_INIT_SCRIPT =
  `try{var d=document.documentElement,l=localStorage,s=l.getItem("${PREFS_KEY}"),o=s?JSON.parse(s):{},t=s?o.theme:l.getItem("${LEGACY_THEME_KEY}");` +
  `if(!/^\\/print(\\/|$)/.test(location.pathname)){` +
  `var k=t=="dark"||t=="system"&&matchMedia("(prefers-color-scheme: dark)").matches,` +
  `a=function(n,v){v&&d.setAttribute(n,v)};` +
  `k&&d.classList.add("dark");a("data-theme",k?"dark":"light");` +
  `a("data-text",(o.textScale==115||o.textScale==130)&&o.textScale);` +
  `a("data-contrast",o.contrast=="high"&&"high");a("data-motion",o.reduceMotion=="on"&&"reduce");` +
  `a("data-readable",o.readableFont===true&&"on");a("data-underline",o.underlineLinks===true&&"on")}}catch(e){}`;
