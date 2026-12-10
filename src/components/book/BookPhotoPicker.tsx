import { useRef } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { CreationPhoto } from "@/lib/book/creation-draft";
export function BookPhotoPicker({ open, photos, onClose, onChoose, onUpload, onRemoveFrame }: { open: boolean; photos: CreationPhoto[]; onClose: () => void; onChoose: (id: string) => void; onUpload?: ((files: File[]) => string[]) | undefined; onRemoveFrame?: (() => void) | undefined }) {
  const input = useRef<HTMLInputElement>(null);
  return <Dialog open={open} onOpenChange={value => { if (!value) onClose(); }}><DialogContent aria-describedby={undefined} className="max-h-[85dvh] w-[calc(100%-24px)] max-w-lg overflow-y-auto">
    <DialogTitle>Add photo</DialogTitle>
    {onRemoveFrame && <Button type="button" variant="outline" className="min-h-11 text-destructive" onClick={onRemoveFrame}><Trash2 />Remove frame</Button>}
    {onUpload && <><Button variant="outline" onClick={() => input.current?.click()}><ImagePlus />Upload a photo</Button><input ref={input} type="file" accept="image/*" className="sr-only" aria-label="Upload photo into selected position" onChange={e => { const files = Array.from(e.target.files ?? []).filter(f => f.type.startsWith("image/")); e.target.value = ""; const [id] = onUpload(files); if (id) onChoose(id); }} /></>}
    <div className="grid grid-cols-3 gap-3">{photos.map(photo => <Button key={photo.id} variant="ghost" className="h-auto overflow-hidden rounded-md p-0" aria-label={`Choose ${photo.name}`} onClick={() => onChoose(photo.id)}><img src={photo.url} alt={`Photo ${photos.indexOf(photo) + 1}`} width={160} height={160} loading="lazy" decoding="async" className="aspect-square w-full object-cover" /></Button>)}</div>
  </DialogContent></Dialog>;
}
