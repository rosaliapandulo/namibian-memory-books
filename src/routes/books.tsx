import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/books")({
  head: () => ({ meta: [
    { title: "My books — Namibian Memory Books" },
    { name: "description", content: "Your personalised memory books." },
    { property: "og:title", content: "My books — Namibian Memory Books" },
    { property: "og:description", content: "Your personalised memory books." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: () => <section className="container-page py-16"><h1 className="text-4xl">My books</h1><p className="mt-4 text-muted-foreground">Saved books are not available yet.</p><Button asChild className="mt-6"><Link to="/occasions">Start your book</Link></Button></section>,
});