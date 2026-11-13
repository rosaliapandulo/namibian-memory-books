import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AccountGate, StatusPill } from "@/components/site/AccountGate";
import { useMyProjects } from "@/lib/account-data";
import { useAddToCart } from "@/lib/cart";
import { getCover, getSize } from "@/lib/catalog";

export const Route = createFileRoute("/books")({
  head: () => ({
    meta: [
      { title: "My books — Namibian Memory Books" },
      { name: "description", content: "Your personalised memory books." },
      { property: "og:title", content: "My books — Namibian Memory Books" },
      { property: "og:description", content: "Your personalised memory books." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <AccountGate title="My books">
      <BooksPage />
    </AccountGate>
  ),
});

function BooksPage() {
  const projects = useMyProjects();
  const addToCart = useAddToCart();
  return (
    <section className="container-page py-12 md:py-16">
      <h1 className="text-4xl md:text-5xl">My books</h1>

      <div className="mt-8 rounded-lg border border-dashed border-border bg-card p-6">
        <p className="font-medium">Book in progress on this device</p>
        <p className="mt-1 text-sm text-muted-foreground">
          The editor saves your design in this browser as you work.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/create">Continue editing</Link>
        </Button>
      </div>

      {projects.isLoading && (
        <Loader2
          className="mt-10 h-6 w-6 animate-spin text-muted-foreground"
          aria-label="Loading"
        />
      )}
      {projects.error && <p className="mt-6 text-destructive">Could not load your books.</p>}
      {projects.data && projects.data.length > 0 && (
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.data.map((p) => (
            <li key={p.id} className="flex flex-col rounded-lg border border-border bg-card p-6">
              <div className="flex items-start justify-between gap-3">
                <p className="font-display text-2xl">{p.title}</p>
                <StatusPill tone={p.status === "ordered" ? "success" : "neutral"}>
                  {p.status === "ordered" ? "Ordered" : "Draft"}
                </StatusPill>
              </div>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">
                {getSize(p.size)?.name ?? p.size} · {getCover(p.cover_type)?.name ?? p.cover_type} ·{" "}
                {p.page_count} pages
              </p>
              {p.status === "draft" && (
                <Button
                  className="mt-5"
                  onClick={() =>
                    addToCart(p.id).then(
                      () => toast.success("Added to your cart"),
                      (err) =>
                        toast.error(err instanceof Error ? err.message : "Could not add to cart"),
                    )
                  }
                >
                  Add to cart
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
