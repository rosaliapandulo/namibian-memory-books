import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { RelayError, getRelay, type UploadRelay } from "@/lib/phone-upload/relay";
import { resizeForUpload } from "@/lib/phone-upload/resize";

export const Route = createFileRoute("/phone-upload")({
  validateSearch: (search: Record<string, unknown>): { s?: string } => {
    const s = search["s"];
    return typeof s === "string" && s ? { s } : {};
  },
  head: () => ({ meta: [{ title: "Send photos from your phone | Goodness Bindery" }, { name: "robots", content: "noindex" }] }),
  component: PhoneUploadRoute,
});

function PhoneUploadRoute() {
  const { s } = Route.useSearch();
  return <PhoneUploadPage code={s} />;
}

type Status = "waiting" | "preparing" | "sending" | "sent" | "failed";
interface Item { key: number; file: File; status: Status; message?: string | undefined }

interface PageProps {
  code: string | undefined;
  relay?: UploadRelay;
  resize?: (blob: Blob) => Promise<Blob>;
}

const LABELS: Record<Status, string> = { waiting: "Waiting", preparing: "Getting ready", sending: "Sending", sent: "Sent", failed: "Not sent" };

export function PhoneUploadPage({ code, relay, resize = resizeForUpload }: PageProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [expired, setExpired] = useState(false);
  const counter = useRef(0);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const queued = useRef(new Set<number>());
  const activeRelay = relay ?? getRelay();

  const patch = (key: number, change: Partial<Item>) => setItems((list) => list.map((i) => (i.key === key ? { ...i, ...change } : i)));

  const upload = async (item: Item) => {
    if (!code) return;
    try {
      patch(item.key, { status: "preparing", message: undefined });
      const small = await resize(item.file);
      patch(item.key, { status: "sending" });
      await activeRelay.sendPhoto(code, small, item.file.name);
      patch(item.key, { status: "sent" });
    } catch (error) {
      if (error instanceof RelayError && error.reason === "expired") setExpired(true);
      const message = error instanceof RelayError
        ? error.reason === "expired" ? "This code has run out." : "We could not reach the computer. Check it is still showing the code."
        : error instanceof Error ? error.message : "Something went wrong.";
      patch(item.key, { status: "failed", message });
    }
  };

  // One photo at a time keeps a slow connection from stalling.
  const enqueue = (item: Item) => {
    if (queued.current.has(item.key)) return;
    queued.current.add(item.key);
    patch(item.key, { status: "waiting", message: undefined });
    queue.current = queue.current.then(async () => {
      try { await upload(item); }
      finally { queued.current.delete(item.key); }
    });
  };

  const onChoose = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    const added = files.map((file) => ({ key: counter.current++, file, status: "waiting" as Status }));
    setItems((list) => [...list, ...added]);
    added.forEach(enqueue);
  };

  const sent = items.filter((i) => i.status === "sent").length;

  if (!code) {
    return <Shell><p className="text-lg">This page needs a code from your computer. Please scan the QR code again.</p></Shell>;
  }
  return (
    <Shell>
      <p className="text-base text-muted-foreground">Choose photos from your phone and they will appear in your photo book on the computer.</p>
      {expired ? (
        <p role="alert" className="rounded-[4px] border border-border bg-card p-4 text-base">This code has run out. On the computer, choose "Make a new code", then scan the new QR code.</p>
      ) : (
        <label className="flex min-h-14 w-full cursor-pointer items-center justify-center rounded-[4px] bg-cta px-4 text-lg font-medium text-cta-foreground hover:bg-primary-deep focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background">
          Choose photos
          <input type="file" accept="image/*" multiple className="sr-only" aria-label="Choose photos" onChange={onChoose} />
        </label>
      )}
      {items.length > 0 && (
        <>
          <p className="text-base font-medium" aria-live="polite">{sent} of {items.length} sent</p>
          <ul className="space-y-2">
            {items.map((i) => (
              <li key={i.key} className="flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-[4px] border border-border bg-card px-3 py-2">
                <span className="min-w-0 flex-1 truncate text-sm">{i.file.name}</span>
                <span className="text-sm font-medium">{LABELS[i.status]}</span>
                {i.status === "failed" && !expired && (
                  <>
                    <span className="w-full text-sm text-muted-foreground">{i.message}</span>
                    <button type="button" className="min-h-11 rounded-[4px] border border-input px-4 text-base" onClick={() => enqueue(i)}>Try again</button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 bg-background px-5 py-8">
      <p className="font-display text-2xl text-muted-foreground">Goodness Bindery</p>
      <h1 className="text-4xl">Send photos to your book</h1>
      {children}
    </main>
  );
}
