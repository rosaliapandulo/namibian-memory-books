import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/orders")({
  head: () => ({ meta: [
    { title: "My orders — Namibian Memory Books" },
    { name: "description", content: "Your photo-book orders." },
    { property: "og:title", content: "My orders — Namibian Memory Books" },
    { property: "og:description", content: "Your photo-book orders." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: () => <section className="container-page py-16"><h1 className="text-4xl">My orders</h1><p className="mt-4 text-muted-foreground">Order tracking is not available yet.</p></section>,
});