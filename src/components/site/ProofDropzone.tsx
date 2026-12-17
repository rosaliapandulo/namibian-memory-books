import { useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import { Camera, FileUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BTN_FLAT } from "@/components/site/layout";
import { ACCEPTED_TEXT, PROOF_STATUS_LABEL, ProofError, checkProofFile, listProofs, proofFileUrl, uploadProof, type ProofInfo } from "@/lib/order-proofs/client";

interface Props {
  order: string;
  token: string;
  /** Called after a proof was stored, so the page can refresh the order's status. */
  onUploaded?: (proof: ProofInfo) => void;
  /** Overrides for tests. */
  upload?: typeof uploadProof;
  list?: typeof listProofs;
}

type Attempt = { key: number; file: File; progress: number; error?: string | undefined };

const useOnline = () => {
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener("online", on); window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  return online;
};

const TARGET = "inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] border border-border px-4 text-sm font-medium hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]";

/** Upload your proof of payment: camera or file on a phone, drag and drop on a computer. No sign-in. */
export function ProofDropzone({ order, token, onUploaded, upload = uploadProof, list = listProofs }: Props) {
  const online = useOnline();
  const [proofs, setProofs] = useState<ProofInfo[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [over, setOver] = useState(false);
  const [done, setDone] = useState(false);
  const counter = useRef(0);
  const fileInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);

  const refresh = useCallback(() => { list(order, token).then(setProofs).catch(() => {}); }, [list, order, token]);
  useEffect(() => { refresh(); const t = window.setInterval(refresh, 15000); return () => window.clearInterval(t); }, [refresh]);

  const patch = (key: number, change: Partial<Attempt>) => setAttempts((a) => a.map((x) => (x.key === key ? { ...x, ...change } : x)));

  const send = useCallback(async (attempt: Attempt) => {
    patch(attempt.key, { error: undefined, progress: 0 });
    try {
      const proof = await upload(attempt.file, order, token, (progress) => patch(attempt.key, { progress }));
      setAttempts((a) => a.filter((x) => x.key !== attempt.key));
      setDone(true);
      setProofs((p) => [...p.filter((x) => x.id !== proof.id), proof]);
      onUploaded?.(proof);
    } catch (error) {
      patch(attempt.key, { error: error instanceof ProofError ? error.message : "The upload did not work. Please try again." });
    }
  }, [upload, order, token, onUploaded]);

  const add = (files: FileList | File[] | null) => {
    for (const file of Array.from(files ?? [])) {
      const check = checkProofFile(file);
      const attempt: Attempt = { key: ++counter.current, file, progress: 0, ...(check.ok ? {} : { error: check.message }) };
      setAttempts((a) => [...a, attempt]);
      setDone(false);
      if (check.ok) void send(attempt);
    }
  };

  const onDrop = (e: DragEvent) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); };
  const busy = attempts.some((a) => !a.error);

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={`rounded-[4px] border border-dashed p-5 ${over ? "border-primary bg-primary/5" : "border-foreground/40"}`}
      >
        <p className="text-sm">Photo or screenshot of your bank slip, or the PDF from your bank.</p>
        <p className="mt-1 text-sm text-muted-foreground">{ACCEPTED_TEXT}.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button type="button" size="lg" className={`${BTN_FLAT} min-h-11`} disabled={!online || busy} onClick={() => fileInput.current?.click()}>
            <FileUp aria-hidden /> Choose a file
          </Button>
          <button type="button" className={`${TARGET} disabled:opacity-50`} disabled={!online || busy} onClick={() => cameraInput.current?.click()}>
            <Camera className="h-4 w-4" aria-hidden /> Take a photo
          </button>
        </div>
        <input ref={fileInput} type="file" className="sr-only" tabIndex={-1} aria-label="Choose a proof of payment file" accept="image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        <input ref={cameraInput} type="file" className="sr-only" tabIndex={-1} aria-label="Take a photo of your proof of payment" accept="image/*" capture="environment" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        {!online && <p role="status" className="mt-3 text-sm text-destructive">You are offline. Connect to the internet to send your proof.</p>}
      </div>

      {attempts.length > 0 && (
        <ul className="mt-4 space-y-3" aria-label="Uploads">
          {attempts.map((a) => (
            <li key={a.key} className="rounded-[4px] border border-border p-3 text-sm">
              <p className="break-words font-medium">{a.file.name}</p>
              {a.error ? (
                <div role="alert" className="mt-1">
                  <p className="text-destructive">{a.error}</p>
                  {checkProofFile(a.file).ok && (
                    <button type="button" className={`${TARGET} mt-2`} disabled={!online} onClick={() => void send(a)}>Try again</button>
                  )}
                  <button type="button" className={`${TARGET} mt-2 ml-2`} onClick={() => setAttempts((x) => x.filter((y) => y.key !== a.key))}>Remove</button>
                </div>
              ) : (
                <div className="mt-2 flex items-center gap-3" role="status">
                  <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden />
                  <progress className="h-2 flex-1" max={1} value={a.progress} aria-label={`Sending ${a.file.name}`} />
                  <span className="tabular-nums">{Math.round(a.progress * 100)}%</span>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {done && !busy && (
        <p role="status" className="mt-4 rounded-[4px] border border-success/50 bg-success/10 p-3 text-sm">
          Thank you. We have your proof of payment and will check it soon.
        </p>
      )}

      {proofs.length > 0 && (
        <div className="mt-6">
          <h3 className="font-display text-lg font-medium">Sent so far</h3>
          <ul className="mt-2 divide-y divide-border text-sm">
            {proofs.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <a href={proofFileUrl(p.id, order, token)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 min-w-0 items-center break-all underline underline-offset-4">{p.fileName}</a>
                <span className={p.status === "rejected" ? "text-destructive" : p.status === "checked" ? "text-success" : "text-muted-foreground"}>{PROOF_STATUS_LABEL[p.status]}</span>
                {p.status === "rejected" && <p className="w-full text-muted-foreground">{p.note ? `${p.note} ` : ""}Please send a new proof.</p>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
