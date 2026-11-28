import { createContext, useContext, type ReactNode } from "react";
import { trimAspect } from "@/lib/book/trims";

/**
 * The shape of every page in the book being drawn (width / height), from the book's trim.
 * The renderer reads it instead of assuming a square, so a page keeps its percent geometry on any trim.
 * With no provider the pages are square, which is what every older book is.
 */
const PageAspectContext = createContext(1);

export const usePageAspect = (): number => useContext(PageAspectContext);

/** Draws everything inside with pages shaped like the trim `sizeId` (missing or unknown = the 20 cm square). */
export function PageShape({ sizeId, children }: { sizeId: string | undefined; children: ReactNode }) {
  return <PageAspectContext.Provider value={trimAspect(sizeId)}>{children}</PageAspectContext.Provider>;
}
