import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TaskOutline } from "./TaskOutline";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getRelay, type UploadRelay } from "@/lib/phone-upload/relay";
import { newSessionCode, phoneUploadUrl, SESSION_TTL_MS } from "@/lib/phone-upload/session";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The same function the normal uploader uses (create.tsx addPhotos). */
  onAddPhotos: (files: File[]) => string[];
  relay?: UploadRelay;
}

interface Arrived { key: number; name: string; url: string }

const formatLeft = (ms: number) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

export function PhoneUploadDialog({ open, onOpenChange, onAddPhotos, relay }: Props) {
  const [nonce, setNonce] = useState(0);
  const [session, setSession] = useState<{ code: string; link: string; createdAt: number } | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [arrived, setArrived] = useState<Arrived[]>([]);
  const addRef = useRef(onAddPhotos);
  addRef.current = onAddPhotos;

  useEffect(() => {
    if (!open) return;
    const activeRelay = relay ?? getRelay();
    const code = newSessionCode();
    const link = phoneUploadUrl(window.location.origin, code);
    const createdAt = Date.now();
    let cancelled = false;
    const urls: string[] = [];
    setSession({ code, link, createdAt });
    setQr(null);
    setNow(createdAt);
    setArrived([]);
    void activeRelay.createSession(code);
    QRCode.toDataURL(link, { margin: 1, width: 240 }).then((dataUrl) => { if (!cancelled) setQr(dataUrl); }, () => {});
    let counter = 0;
    const unsubscribe = activeRelay.receivePhotos(code, ({ name, blob }) => {
      const file = new File([blob], name, { type: blob.type || "image/jpeg" });
      addRef.current([file]);
      const url = URL.createObjectURL(blob);
      urls.push(url);
      setArrived((list) => [...list, { key: counter++, name, url }]);
    });
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      cancelled = true;
      unsubscribe();
      clearInterval(timer);
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [open, nonce, relay]);

  const left = session ? session.createdAt + SESSION_TTL_MS - now : 0;
  const expired = session !== null && left <= 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Smartphone className="size-5" />Add photos from your phone</DialogTitle>
          <DialogDescription>Point your phone camera at this square, then choose the photos you want. They appear here and in your book.</DialogDescription>
        </DialogHeader>
        <TaskOutline id="phone-upload" current={arrived.length > 0 ? 3 : 0} />
        {session && !expired && (
          <div className="space-y-3 text-center">
            {qr ? <img src={qr} alt="QR code to open the photo page on your phone" width={240} height={240} className="mx-auto rounded-md border border-border" /> : <div className="mx-auto size-60 animate-pulse rounded-md bg-secondary" />}
            <p className="text-xs text-muted-foreground">Or type this address into your phone:</p>
            <p className="break-all rounded-md bg-secondary px-3 py-2 text-sm">{session.link}</p>
            <p className="text-sm text-muted-foreground">This code works for another {formatLeft(left)}.</p>
          </div>
        )}
        {expired && (
          <p role="alert" className="rounded-md border border-border bg-secondary p-3 text-sm">This code has expired. Make a new code to keep adding photos from your phone.</p>
        )}
        {arrived.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">{arrived.length} {arrived.length === 1 ? "photo" : "photos"} added</p>
            <ul className="grid grid-cols-4 gap-2">
              {arrived.map((a) => <li key={a.key}><img src={a.url} alt={a.name} className="aspect-square w-full rounded-md object-cover" /></li>)}
            </ul>
          </div>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" className="min-h-11" onClick={() => setNonce((n) => n + 1)}>Make a new code</Button>
          <Button className="min-h-11" onClick={() => onOpenChange(false)}>Done</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
