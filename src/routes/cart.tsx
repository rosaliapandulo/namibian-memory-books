import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [
    { title: "Cart — Namibian Memory Books" },
    { name: "description", content: "Your photo-book shopping cart." },
    { property: "og:title", content: "Cart — Namibian Memory Books" },
    { property: "og:description", content: "Your photo-book shopping cart." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: () => <section className="container-page py-16"><h1 className="text-4xl">Cart</h1><p className="mt-4 text-muted-foreground">Cart and checkout are not available yet.</p></section>,
});