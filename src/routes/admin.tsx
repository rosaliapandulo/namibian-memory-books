import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [
    { title: "Administration — Namibian Memory Books" },
    { name: "description", content: "Photo-book administration." },
    { property: "og:title", content: "Administration — Namibian Memory Books" },
    { property: "og:description", content: "Photo-book administration." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: () => <section className="container-page py-16"><h1 className="text-4xl">Administration</h1><p className="mt-4 text-muted-foreground">The administration dashboard is not available yet.</p></section>,
});