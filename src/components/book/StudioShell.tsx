import { useLayoutEffect, type ReactNode } from "react";
import { hideSiteChrome } from "@/lib/book/studio-shell";

/**
 * Full-viewport frame for the editor. The site header, promo bar, skip link and footer are hidden and inert while it is open.
 * From tablet width up the tools and book scroll in their own columns.
 */
export function StudioShell({ children }: { children: ReactNode }) {
  useLayoutEffect(() => hideSiteChrome(document.getElementById("main"), document.documentElement), []);
  return <div data-studio-shell className="fixed inset-x-0 top-0 z-40 h-dvh overflow-y-auto overscroll-contain bg-background md:overflow-hidden">{children}</div>;
}
