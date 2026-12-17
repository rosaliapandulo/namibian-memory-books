import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { PROOF_STATUS_LABEL, adminListProofs, adminProofBlobUrl, adminSetProofStatus, type ProofInfo, type ProofStatus } from "@/lib/order-proofs/client";
import { Pill, fieldCls, textBtn, type Tone } from "./admin-ui";

const TONE: Record<ProofStatus, Tone> = { received: "wait", checked: "good", rejected: "bad" };
const BTN = "inline-flex min-h-11 items-center justify-center rounded-[4px] border border-border px-3 text-sm font-medium hover:bg-muted disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]";

/** Opens the file through the administrator's sign-in, so it also works when the file route needs a Bearer token. */
function Preview({ proof }: { proof: ProofInfo }) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let made: string | null = null;
    let cancelled = false;
    adminProofBlobUrl(proof.id, proof.orderRef).then((u) => { if (cancelled) URL.revokeObjectURL(u); else { made = u; setUrl(u); } }).catch(() => setFailed(true));
    return () => { cancelled = true; if (made) URL.revokeObjectURL(made); };
  }, [proof.id, proof.orderRef]);
  const isPdf = proof.mime === "application/pdf";
  if (failed) return <span className="text-sm text-destructive">Could not open the file.</span>;
  if (!url) return <span className="inline-block h-20 w-20 rounded-[4px] bg-muted" aria-hidden />;
  return (
    <a href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4" aria-label={`Open ${proof.fileName}`}>
      {isPdf ? <span className="inline-flex h-20 w-20 items-center justify-center rounded-[4px] border border-border text-sm font-medium">PDF</span> : <img src={url} alt={`Proof ${proof.fileName}`} className="h-20 w-20 rounded-[4px] border border-border object-cover" />}
    </a>
  );
}

/** What the customer sent as proof of payment, with buttons to mark each file checked or not accepted. */
export function ProofsList({ orderRef, onChanged }: { orderRef: string; onChanged?: () => void }) {
  const [proofs, setProofs] = useState<ProofInfo[] | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState<number | null>(null);
  const [rejecting, setRejecting] = useState<number | null>(null);
  const [note, setNote] = useState("");

  const load = useCallback(() => { adminListProofs(orderRef).then((p) => { setProofs(p); setError(false); }).catch(() => setError(true)); }, [orderRef]);
  useEffect(() => { load(); }, [load]);

  const set = async (p: ProofInfo, status: ProofStatus, why = "") => {
    setBusy(p.id);
    try {
      const changed = await adminSetProofStatus(p.id, status, why);
      setProofs((list) => (list ?? []).map((x) => (x.id === changed.id ? changed : x)));
      setRejecting(null); setNote("");
      toast.success(`Proof marked ${PROOF_STATUS_LABEL[status].toLowerCase()}`);
      onChanged?.();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not change this proof."); }
    finally { setBusy(null); }
  };

  if (error) return <p className="text-destructive">Could not load the proofs. <button type="button" className={textBtn} onClick={load}>Try again</button></p>;
  if (!proofs) return <p className="text-muted-foreground">Loading.</p>;
  if (proofs.length === 0) return <p className="text-muted-foreground">No proof of payment sent yet.</p>;
  return (
    <ul className="space-y-4">
      {proofs.map((p) => (
        <li key={p.id} className="flex flex-wrap items-start gap-4">
          <Preview proof={p} />
          <div className="min-w-0 flex-1">
            <p className="break-all font-medium">{p.fileName}</p>
            <p className="text-muted-foreground">{new Date(p.createdAt).toLocaleString("en-NA")} · {Math.max(1, Math.round(p.size / 1024))} KB</p>
            <div className="mt-1"><Pill tone={TONE[p.status]}>{PROOF_STATUS_LABEL[p.status]}</Pill></div>
            {p.status === "rejected" && p.note && <p className="mt-1">Note to customer: {p.note}</p>}
            {rejecting === p.id ? (
              <div className="mt-2 space-y-2">
                <label className="block"><span className="mb-1 block text-muted-foreground">Why? The customer will see this.</span>
                  <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} className={`${fieldCls} w-full`} /></label>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={BTN} disabled={busy === p.id} onClick={() => void set(p, "rejected", note)}>Not accepted</button>
                  <button type="button" className={textBtn} onClick={() => { setRejecting(null); setNote(""); }}>Cancel</button>
                </div>
              </div>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {p.status !== "checked" && <button type="button" className={BTN} disabled={busy === p.id} onClick={() => void set(p, "checked")}>Mark checked</button>}
                {p.status !== "rejected" && <button type="button" className={BTN} disabled={busy === p.id} onClick={() => setRejecting(p.id)}>Not accepted</button>}
                {p.status !== "received" && <button type="button" className={BTN} disabled={busy === p.id} onClick={() => void set(p, "received")}>Back to received</button>}
              </div>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
