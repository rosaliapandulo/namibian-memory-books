import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, Copy, Loader2, Pencil, Trash2 } from "lucide-react";
import { deleteAccountProject, duplicateAccountProject, loadAccountProjectIntoDraft, renameAccountProject } from "@/lib/book/cloud-save";
import { useAuth } from "@/lib/auth";
import { loadLocalDraft } from "@/lib/book/local-draft";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AccountGate, StatusPill } from "@/components/site/AccountGate";
import { booksViewState, DraftRow, EmptyState } from "@/components/site/BooksList";
import { BTN_FLAT, CARD, PAGE_PAD, PAGE_WIDTH } from "@/components/site/layout";
import { useMyProjects } from "@/lib/account-data";
import { usePrompt } from "@/components/ui/prompt-dialog";
import { useAddToCart } from "@/lib/cart";
import { getCover, getSize } from "@/lib/catalog";

export const Route = createFileRoute("/books")({
  head: () => ({
    meta: [
      { title: "My books | Goodness Bindery" },
      { name: "description", content: "Your personalised memory books." },
      { property: "og:title", content: "My books | Goodness Bindery" },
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
  const { prompt, dialog: promptDialog } = usePrompt();
  const rename = async (id: string, current: string) => {
    const title = await prompt({ title: "Rename this book", defaultValue: current, confirmLabel: "Rename" });
    if (title === null || title === current) return;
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
  const bookToDelete = projects.data?.find((project) => project.id === confirmDelete);
  return (
    <section className={`${PAGE_WIDTH} ${PAGE_PAD}`}>
      {promptDialog}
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

      <AlertDialog open={!!bookToDelete} onOpenChange={(open) => { if (!open && !busy) setConfirmDelete(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this draft?</AlertDialogTitle>
            <AlertDialogDescription>This removes “{bookToDelete?.title}” from your account library.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy !== null}>Keep draft</AlertDialogCancel>
            <AlertDialogAction disabled={busy !== null} onClick={(event) => {
              event.preventDefault();
              if (bookToDelete) void remove(bookToDelete.id);
            }}>{busy === `${bookToDelete?.id}:delete` ? "Deleting…" : "Delete draft"}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-border pb-7">
        <div>
          <h1 className="text-5xl md:text-6xl">My books</h1>
          <p className="mt-3 max-w-lg text-muted-foreground">Pick up where you left off, open a book saved to your account, or start a new one.</p>
        </div>
        <Link to="/orders" className="inline-flex min-h-11 items-center underline underline-offset-4">View orders</Link>
      </header>

      <div className="mt-8 space-y-8">
        {state === "loading" && <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" aria-hidden="true" />Loading your books…</p>}
        {state === "error" && <div role="alert" className={`${CARD} space-y-3 p-5`}>
          <p>We couldn’t load the books saved to your account.</p>
          <Button variant="outline" onClick={() => void projects.refetch()} disabled={projects.isFetching}>Try again</Button>
        </div>}
        {state === "empty" && (
          <EmptyState
            title="No books yet"
            body="Choose an occasion and add your photos to make your first book."
            action={{ to: "/occasions", label: "Start a book" }}
          />
        )}
        {draft && <section aria-labelledby="device-books-heading">
          <h2 id="device-books-heading" className="mb-3 font-display text-2xl">On this device</h2>
          <ul><DraftRow title={draft.title} savedAt={draft.savedAt} /></ul>
        </section>}
        {state === "list" && <section aria-labelledby="account-books-heading">
          <h2 id="account-books-heading" className="mb-3 font-display text-2xl">Saved to your account</h2>
          {projects.error && <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <p>We couldn’t load your account books.</p>
            <Button variant="outline" size="sm" disabled={projects.isFetching} onClick={() => void projects.refetch()}>Try again</Button>
          </div>}
          {projects.isLoading && <p role="status" className="mb-4 text-sm text-muted-foreground">Loading account books…</p>}
          <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {projects.data?.map((p) => (
              <li key={p.id} className={`${CARD} flex flex-col p-5`}>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="min-w-0 break-words font-display text-2xl">{p.title.trim() || "Untitled book"}</h3>
                  <StatusPill tone={p.status === "ordered" ? "success" : "neutral"}>
                    {p.status === "ordered" ? "Ordered" : "Draft"}
                  </StatusPill>
                </div>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">
                  {getSize(p.size)?.name ?? p.size} · {getCover(p.cover_type)?.name ?? p.cover_type} · {p.page_count} pages
                </p>
                <div className="mt-5 flex flex-wrap items-start gap-2">
                  <Button size="sm" className={`${BTN_FLAT}`} disabled={busy !== null} onClick={() => void open(p.id)}>
                    {busy === `${p.id}:open` ? <Loader2 className="animate-spin" /> : null}{p.status === "draft" ? "Continue editing" : "Open in editor"}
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
                </div>
                <details className="mt-3 border-t border-border">
                  <summary className="min-h-11 cursor-pointer py-3 text-sm text-muted-foreground">Manage book</summary>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="ghost" size="sm" className={BTN_FLAT} disabled={busy !== null} onClick={() => rename(p.id, p.title)}><Pencil />Rename</Button>
                    <Button variant="ghost" size="sm" className={BTN_FLAT} disabled={busy !== null} onClick={() => duplicate(p.id)}>{busy === `${p.id}:copy` ? <Loader2 className="animate-spin" /> : <Copy />}Duplicate</Button>
                    {p.status === "draft" && <Button variant="ghost" size="sm" className={BTN_FLAT} disabled={busy !== null} onClick={() => setConfirmDelete(p.id)}><Trash2 />Delete</Button>}
                  </div>
                </details>
              </li>
            ))}
            <li>
              <Link to="/occasions" className="flex min-h-40 h-full flex-col items-center justify-center rounded-[4px] border border-dashed border-input bg-card p-6 text-center underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                <BookOpen className="mb-2 size-5" aria-hidden="true" />
                <span className="font-display text-2xl">Start another book</span>
                <span className="mt-2 text-sm text-muted-foreground">Choose an occasion to begin.</span>
              </Link>
            </li>
          </ul>
        </section>}
      </div>
    </section>
  );
}
