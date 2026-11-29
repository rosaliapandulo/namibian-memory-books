import type { ReactNode } from "react";
import { KIDS_CLIPART, kidsArtMarkup, type KidsClipartId } from "@/lib/book/kids-clipart";

/**
 * Kids clip art (category "Kids"): 24 friendly one-colour pieces drawn in code, see src/lib/book/kids-clipart.ts.
 * The markup is our own constant text (never customer input), so it is set as the group's content.
 */
export const kidsArt = Object.fromEntries(KIDS_CLIPART.map((c) => [c.id, <g key={c.id} dangerouslySetInnerHTML={{ __html: kidsArtMarkup(c.id) }} />])) as Record<KidsClipartId, ReactNode>;
