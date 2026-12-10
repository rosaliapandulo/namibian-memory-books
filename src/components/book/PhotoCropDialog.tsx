import { useEffect, useRef, useState } from "react";
import Cropper from "cropperjs";
import "cropperjs/dist/cropper.css";
import "./studio-photo-crop.css";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cropFromRect, rectFromCrop, type CropSize } from "@/lib/book/photo-crop";
import type { Crop } from "@/lib/book/types";

export function PhotoCropDialog({ src, crop, aspect, onApply, onClose, onRestoreFocus }: {
  src: string; crop: Crop; aspect: number;
  onApply: (crop: Crop) => void; onClose: () => void; onRestoreFocus: () => void;
}) {
  const [img, setImage] = useState<HTMLImageElement | null>(null);
  const instance = useRef<Cropper | null>(null);
  const original = useRef(crop);
  const initial = useRef<ReturnType<Cropper["getData"]> | null>(null);
  const [size, setSize] = useState<CropSize | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!img) return;
    let active = true;
    const cropper = new Cropper(img, {
      aspectRatio: aspect,
      viewMode: 1,
      dragMode: "move",
      cropBoxMovable: false,
      cropBoxResizable: true,
      toggleDragModeOnDblclick: false,
      checkOrientation: false,
      checkCrossOrigin: false,
      zoomOnWheel: false,
      rotatable: false,
      scalable: false,
      responsive: true,
      restore: true,
      minContainerWidth: 0,
      minContainerHeight: 0,
      minCropBoxWidth: 20,
      minCropBoxHeight: 20,
      ready() {
        if (!active) return;
        const { naturalWidth: width, naturalHeight: height } = cropper.getImageData();
        if (!width || !height) return;
        const dimensions = { width, height };
        cropper.setData(rectFromCrop(original.current, dimensions, aspect));
        initial.current = cropper.getData();
        setSize(dimensions);
      },
    });
    instance.current = cropper;
    return () => { active = false; instance.current = null; cropper.destroy(); };
  }, [src, aspect, img]);
  const apply = () => {
    if (!size || !instance.current || !initial.current) return;
    const current = instance.current.getData();
    const old = initial.current;
    if (Math.max(Math.abs(old.x - current.x), Math.abs(old.y - current.y), Math.abs(old.width - current.width), Math.abs(old.height - current.height)) > 0.5) onApply(cropFromRect(current, size, aspect));
    onClose();
  };
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent className="studio-crop-dialog max-h-[95dvh] max-w-2xl overflow-y-auto" onCloseAutoFocus={(e) => { e.preventDefault(); onRestoreFocus(); }}>
      <DialogTitle>Crop photo</DialogTitle>
      <DialogDescription>Drag the photo inside the box to reposition it. Pull an edge or corner inward to trim. The frame on your page and your original photo stay unchanged.</DialogDescription>
      <div className="studio-crop-surface" tabIndex={0} role="group" aria-label="Photo crop. Arrow keys move the photo; plus and minus adjust the crop."
        onKeyDown={(e) => {
          const c = instance.current;
          if (!size || !c) return;
          const step = e.shiftKey ? 12 : 3;
          if (e.key === "ArrowLeft") c.move(-step, 0);
          else if (e.key === "ArrowRight") c.move(step, 0);
          else if (e.key === "ArrowUp") c.move(0, -step);
          else if (e.key === "ArrowDown") c.move(0, step);
          else if (e.key === "+" || e.key === "=") c.zoom(0.08);
          else if (e.key === "-") c.zoom(-0.08);
          else return;
          e.preventDefault();
        }}>
        <img ref={setImage} src={src} alt="Original photo to crop" onError={() => setFailed(true)} />
      </div>
      {failed && <p role="alert" className="text-sm">This photo could not be loaded.</p>}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button variant="ghost" disabled={!size} onClick={() => { if (size) { instance.current?.reset(); instance.current?.setData(rectFromCrop({ x: 50, y: 50, zoom: 1 }, size, aspect)); } }}>Reset crop</Button>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button disabled={!size || failed} onClick={apply}>Apply crop</Button>
      </div>
    </DialogContent>
  </Dialog>;
}
