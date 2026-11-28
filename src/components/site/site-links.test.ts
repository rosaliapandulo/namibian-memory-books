import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { FOOTER_COLUMNS } from "./SiteFooter";
import { NAV_LINKS } from "./SiteHeader";
import { OCCASIONS } from "@/lib/occasions";

const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
const exists = (path: string) => router.matchRoutes(path).at(-1)?.routeId !== rootRouteId;

describe("front door links", () => {
  it("every header link goes to a real page", () => {
    for (const n of NAV_LINKS) expect(exists(n.to), n.to).toBe(true);
  });

  it("every footer link goes to a real page", () => {
    const paths = FOOTER_COLUMNS.flatMap((c) => c.links.map((l) => (l.params ? l.to.replace("$slug", l.params.slug) : l.to)));
    expect(paths.length).toBeGreaterThan(8);
    for (const p of paths) expect(exists(p), p).toBe(true);
  });

  it("the occasion pages exist for every occasion", () => {
    for (const o of OCCASIONS) expect(exists(`/occasions/${o.id}`), o.id).toBe(true);
  });
});
