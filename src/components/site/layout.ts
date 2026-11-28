/**
 * Shared page frame for the header, home page and footer: content 1200px wide, gutter 20px on phones and 32px from tablet up.
 * (1264px box = 1200px of content + two 32px gutters.)
 */
export const PAGE_WIDTH = "mx-auto w-full max-w-[79rem] px-5 md:px-8";

/** One vertical rhythm: each section adds 32px (phone) or 48px (desktop) above and below, so neighbours sit 64px or 96px apart. */
export const SECTION_RHYTHM = "py-8 md:py-12";

/** Reading pages (FAQ, contact, legal): the same gutter as PAGE_WIDTH on a 48rem column. */
export const PAGE_NARROW = "mx-auto w-full max-w-3xl px-5 md:px-8";

/** Top and bottom padding of a content page: 48px on phones, 64px from tablet up, the same on every route. */
export const PAGE_PAD = "py-12 md:py-16";

/** Space between the major blocks inside a content page. */
export const BLOCK_GAP = "mt-12 md:mt-16";

/** Flat 4px corners and no lift, for the shared Button on content routes. */
export const BTN_FLAT = "rounded-[4px] shadow-none! hover:translate-y-0";

/** A text link that keeps its look but has a 44px tall hit area. */
export const LINK_HIT = "inline-flex min-h-11 items-center";

/** Hairline card: 4px corners, a 1px border, no shadow. */
export const CARD = "rounded-[4px] border border-border bg-card";

/** The quiet dark button: ink fill with paper text in light mode, paper fill with ink text in dark mode. Use with the default Button variant. */
export const BTN_INK = "bg-foreground text-background hover:bg-foreground/85";
