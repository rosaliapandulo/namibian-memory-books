import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import { deleteAccountProject, duplicateAccountProject, loadAccountProjectIntoDraft, renameAccountProject } from "@/lib/book/cloud-save";
import { useAuth } from "@/lib/auth";
import { loadLocalDraft } from "@/lib/book/local-draft";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Copy } from "lucide-react";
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
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const run = async (id: string, label: string, fn: () => Promise<unknown>) => {
    setBusy(`${id}:${label}`);
    try { await fn(); } catch (err) { toast.error(err instanceof Error ? err.message : "Something went wrong"); } finally { setBusy(null); }
  };
  const [replacing, setReplacing] = useState<{ id: string; title: string; savedAt: string } | null>(null);
  const openNow = (id: string) => run(id, "open", async () => {
    await loadAccountProjectIntoDraft(id);
    void navigate({ to: "/create", search: {} });
  });
  // Opening replaces the one book kept in this browser, so ask first unless it is this same book.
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
  return (
    <section className="container-page py-12 md:py-16">
      <AlertDialog open={replacing !== null} onOpenChange={(o) => !o && setReplacing(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace the book on this device?</AlertDialogTitle>
            <AlertDialogDescription>
              This browser is holding "{replacing?.title}", last saved {replacing ? new Date(replacing.savedAt).toLocaleString() : ""}.
              Opening another book replaces it here. If it isn't saved to your account, open it and press Save first.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (replacing) void openNow(replacing.id); setReplacing(null); }}>Replace and open</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <h1 className="text-4xl md:text-5xl">My books</h1>

      <div className="mt-8 rounded-lg border border-dashed border-border bg-card p-6">
        <p className="font-medium">Book in progress on this device</p>
        <p className="mt-1 text-sm text-muted-foreground">
          The editor saves your design in this browser as you work. Use "Open in editor" below to
          continue a book saved to your account on this or any other device.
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
              <div className="mt-5 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" disabled={busy !== null} onClick={() => void open(p.id)}>
                  {busy === `${p.id}:open` ? <Loader2 className="animate-spin" /> : null}Open in editor
                </Button>
                <Button variant="ghost" size="sm" disabled={busy !== null} onClick={() => rename(p.id, p.title)}><Pencil />Rename</Button>
                <Button variant="ghost" size="sm" disabled={busy !== null} onClick={() => duplicate(p.id)}>{busy === `${p.id}:copy` ? <Loader2 className="animate-spin" /> : <Copy />}Duplicate</Button>
                {p.status === "draft" && (confirmDelete === p.id
                  ? <Button variant="destructive" size="sm" disabled={busy !== null} onClick={() => remove(p.id)}>Delete for good?</Button>
                  : <Button variant="ghost" size="sm" disabled={busy !== null} onClick={() => setConfirmDelete(p.id)}><Trash2 />Delete</Button>)}
              </div>
              {p.status === "draft" && (
                <Button
                  className="mt-3"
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
