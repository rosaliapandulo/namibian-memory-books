import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import { deleteAccountProject, duplicateAccountProject, loadAccountProjectIntoDraft, renameAccountProject } from "@/lib/book/cloud-save";
import { useAuth } from "@/lib/auth";
import { loadLocalDraft } from "@/lib/book/local-draft";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AccountGate, PageHeading, StatusPill } from "@/components/site/AccountGate";
import { booksViewState, DraftRow, EmptyState } from "@/components/site/BooksList";
import { BTN_FLAT, BTN_INK, CARD, PAGE_PAD, PAGE_WIDTH } from "@/components/site/layout";
import { useMyProjects } from "@/lib/account-data";
import { useAddToCart } from "@/lib/cart";
import { getCover, getSize } from "@/lib/catalog";

export const Route = createFileRoute("/books")({
  head: () => ({
    meta: [
      { title: "My books | Goodness Bindery" },
      { name: "description", content: "Your saved photo books." },
      { property: "og:title", content: "My books | Goodness Bindery" },
      { property: "og:description", content: "Your saved photo books." },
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
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  // undefined while we look, null when this browser holds no book.
  const [draft, setDraft] = useState<{ title: string; savedAt: string } | null | undefined>(undefined);
  useEffect(() => {
    loadLocalDraft()
      .then((d) => setDraft(d?.studio ? { title: d.studio.front.title || d.title || "Untitled book", savedAt: d.savedAt } : null))
      .catch(() => setDraft(null));
  }, []);
  const run = async (id: string, label: string, fn: () => Promise<unknown>) => {
    setBusy(`${id}:${label}`);
    try { await fn(); } catch (err) { toast.error(err instanceof Error ? err.message : "Something went wrong"); } finally { setBusy(null); }
  };
  const [replacing, setReplacing] = useState<{ id: string; title: string; savedAt: string } | null>(null);
  const openNow = (id: string) => run(id, "open", async () => {
    await loadAccountProjectIntoDraft(id);
    void navigate({ to: "/create", search: {} });
  });
  // Opening puts the book being edited here away in My books, so say so first unless it is this same book.
  const open = async (id: string) => {
    const draft = await loadLocalDraft().catch(() => undefined);
    if (draft?.studio && draft.cloudProjectId !== id) {
      setReplacing({ id, title: draft.studio.front.title || draft.title || "Untitled book", savedAt: draft.savedAt });
      return;
    }
    void openNow(id);
  };
  const rename = (id: string, current: string) => {
    const title = window.prompt("Rename this book", current);
    if (title === null || title.trim() === current) return;
    void run(id, "rename", async () => { await renameAccountProject(id, title); await qc.invalidateQueries({ queryKey: ["projects"] }); toast.success("Renamed"); });
  };
  const { user } = useAuth();
  const duplicate = (id: string) => run(id, "copy", async () => { if (!user) return; await duplicateAccountProject(id, user.id); await qc.invalidateQueries({ queryKey: ["projects"] }); toast.success("Copy made"); });
  const remove = (id: string) => run(id, "delete", async () => { await deleteAccountProject(id); setConfirmDelete(null); await qc.invalidateQueries({ queryKey: ["projects"] }); toast.success("Book deleted"); });
  const state = booksViewState({
    loading: projects.isLoading || draft === undefined,
    failed: !!projects.error,
    projectCount: projects.data?.length ?? 0,
    hasDraft: !!draft,
  });
  return (
    <section className={`${PAGE_WIDTH} ${PAGE_PAD}`}>
      <AlertDialog open={replacing !== null} onOpenChange={(o) => !o && setReplacing(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Open this book here?</AlertDialogTitle>
            <AlertDialogDescription>
              This browser is holding "{replacing?.title}", last saved {replacing ? new Date(replacing.savedAt).toLocaleString() : ""}.
              Opening another book keeps "{replacing?.title}" in My books in the editor, so you can switch back to it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Not now</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (replacing) void openNow(replacing.id); setReplacing(null); }}>Open it</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <PageHeading eyebrow="Your account" title="My books" intro="Every book you are making. Your design saves in this browser as you work. A copy goes to your account when you save it or add it to your cart." />
        </div>
        {state === "list" && (
          <Button asChild className={`h-11 ${BTN_FLAT}`}>
            <Link to="/occasions">Start a new book</Link>
          </Button>
        )}
      </div>

      <div className="mt-10">
        {state === "loading" && <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="Loading" />}
        {state === "error" && <p role="alert" className="text-destructive">We could not load your books. Please refresh the page.</p>}
        {state === "empty" && (
          <EmptyState
            title="No books yet"
            body="Pick an occasion, add your photos and your book will be kept here while you work on it."
            action={{ to: "/occasions", label: "Start your book" }}
          />
        )}
        {state === "list" && (
          <ul className="grid gap-4">
            {draft && <DraftRow title={draft.title} savedAt={draft.savedAt} />}
            {projects.error && <li role="alert" className="text-sm text-muted-foreground">Books saved to your account could not be loaded just now.</li>}
            {projects.data?.map((p) => (
              <li key={p.id} className={`${CARD} flex flex-col p-6 ${p.status === "ordered" ? "bg-secondary/40" : ""}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="eyebrow text-xs! text-muted-foreground">{p.status === "ordered" ? "Ordered, no longer a draft" : "Draft, not ordered yet"}</p>
                    <p className="mt-2 break-words font-display text-2xl">{p.title}</p>
                  </div>
                  <StatusPill tone={p.status === "ordered" ? "success" : "neutral"}>
                    {p.status === "ordered" ? "Ordered" : "Draft"}
                  </StatusPill>
                </div>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">
                  {getSize(p.size)?.name ?? p.size} · {getCover(p.cover_type)?.name ?? p.cover_type} · {p.page_count} pages
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Button size="sm" className={`${BTN_FLAT} ${BTN_INK}`} disabled={busy !== null} onClick={() => void open(p.id)}>
                    {busy === `${p.id}:open` ? <Loader2 className="animate-spin" /> : null}Open in editor
                  </Button>
                  {p.status === "draft" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className={BTN_FLAT}
                      onClick={() =>
                        addToCart(p.id).then(
                          () => toast.success("Added to your cart"),
                          (err) => toast.error(err instanceof Error ? err.message : "Could not add to cart"),
                        )
                      }
                    >
                      Add to cart
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" className={BTN_FLAT} disabled={busy !== null} onClick={() => rename(p.id, p.title)}><Pencil />Rename</Button>
                  <Button variant="ghost" size="sm" className={BTN_FLAT} disabled={busy !== null} onClick={() => duplicate(p.id)}>{busy === `${p.id}:copy` ? <Loader2 className="animate-spin" /> : <Copy />}Duplicate</Button>
                  {p.status === "draft" && (confirmDelete === p.id
                    ? <Button variant="destructive" size="sm" className={BTN_FLAT} disabled={busy !== null} onClick={() => remove(p.id)}>Delete for good?</Button>
                    : <Button variant="ghost" size="sm" className={BTN_FLAT} disabled={busy !== null} onClick={() => setConfirmDelete(p.id)}><Trash2 />Delete</Button>)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
