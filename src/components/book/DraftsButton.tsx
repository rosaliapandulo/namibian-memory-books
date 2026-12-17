import { useEffect, useState } from "react";
import { BookCopy, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePrompt } from "@/components/ui/prompt-dialog";
import { deleteSavedDraft, listDrafts, openSavedDraft, renameSavedDraft, type DraftSummary, type StoredDraft } from "@/lib/book/local-draft";

/** "My books" in the editor: every book kept in this browser, with switch, rename, delete and start-new. */
export function DraftsButton({ beforeSwitch, onOpened, onNew }: {
  /** Saves any unsaved change first, so nothing is lost when the book changes. */
  beforeSwitch: () => Promise<void>;
  onOpened: (draft: StoredDraft) => void;
  onNew: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<DraftSummary[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const { prompt, dialog: promptDialog } = usePrompt();

  const refresh = () => listDrafts().then(setList).catch(() => setError("Could not read the books saved in this browser."));
  useEffect(() => {
    if (!open) return;
    setError(""); setConfirmId(null);
    void beforeSwitch().catch(() => undefined).then(refresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError("");
    try { await fn(); } catch { setError("That did not work. Your books are untouched."); } finally { setBusy(false); }
  };

  const rename = async (d: DraftSummary) => {
    const title = await prompt({ title: "Rename this book", defaultValue: d.title, confirmLabel: "Rename" });
    if (title === null || title === d.title) return;
    void run(async () => { await renameSavedDraft(d.id, title); await refresh(); });
  };

  const count = list?.length ?? 0;
  return <>
    <Button variant="ghost" size="sm" onClick={() => setOpen(true)} aria-haspopup="dialog"><BookCopy /><span className="hidden sm:inline">My books</span></Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>My books in this browser</DialogTitle>
          <DialogDescription>Work on more than one book. Each one keeps its own photos and pages, saved in this browser only. Save to your account to open a book on another device.</DialogDescription>
        </DialogHeader>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {list === null ? <p role="status" className="text-sm text-muted-foreground">Loading…</p> : count === 0 ? <p className="text-sm text-muted-foreground">No books yet.</p> :
          <ul className="max-h-[50vh] space-y-2 overflow-y-auto" aria-label="Books in this browser">
            {list.map((d) => <li key={d.id || "current"} className="flex flex-wrap items-center gap-2 rounded-md border border-border p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{d.title}{d.active && <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">Open now</span>}</p>
                <p className="text-xs text-muted-foreground">{d.pages} pages · {d.photos} photos · saved {new Date(d.savedAt).toLocaleString("en-NA", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}{d.fromAccount ? " · in your account" : ""}</p>
              </div>
              {!d.active && (confirmId === d.id ? <>
                <span className="text-xs">Delete for good?</span>
                <Button size="sm" variant="destructive" disabled={busy} onClick={() => run(async () => { await deleteSavedDraft(d.id); setConfirmId(null); await refresh(); })}>Yes, delete</Button>
                <Button size="sm" variant="outline" onClick={() => setConfirmId(null)}>Keep</Button>
              </> : <>
                <Button size="sm" disabled={busy} onClick={() => run(async () => { await beforeSwitch(); const draft = await openSavedDraft(d.id); if (draft) { onOpened(draft); setOpen(false); } else await refresh(); })}>Open</Button>
                <Button size="icon-sm" variant="ghost" aria-label={`Rename ${d.title}`} disabled={busy} onClick={() => rename(d)}><Pencil /></Button>
                <Button size="icon-sm" variant="ghost" aria-label={`Delete ${d.title}`} disabled={busy} onClick={() => setConfirmId(d.id)}><Trash2 /></Button>
              </>)}
            </li>)}
          </ul>}
        <Button variant="outline" disabled={busy} onClick={() => run(async () => { setOpen(false); await onNew(); })}><Plus />Start a new book</Button>
      </DialogContent>
    </Dialog>
    {promptDialog}
  </>;
}
