import { useEffect, useRef, useState, type RefObject } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ASSET_MAX_BYTES } from "@/lib/book/asset-library";

async function imageSource(source: string | undefined, root: HTMLDivElement | null) {
  if (source) return source;
  const svg = root?.querySelector("svg");
  if (!svg) throw new Error("The artwork is unavailable.");
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("width", "1000");
  copy.setAttribute("height", "1000");
  const originals = [svg, ...svg.querySelectorAll("*")];
  [copy, ...copy.querySelectorAll("*")].forEach((el, i) => {
    const style = getComputedStyle(originals[i]!);
    for (const key of ["fill", "stroke", "color", "stop-color"]) {
      const value = style.getPropertyValue(key);
      if (value && !value.includes("url(")) el.setAttribute(key, value);
    }
  });
  for (const el of copy.querySelectorAll("image")) {
    const href = el.getAttribute("href") ?? el.getAttributeNS("http://www.w3.org/1999/xlink", "href");
    if (!href || href.startsWith("data:")) continue;
    const url = new URL(href, location.href);
    if (url.origin !== location.origin) throw new Error("This artwork cannot be exported.");
    const response = await fetch(url);
    if (!response.ok) throw new Error("Could not open the artwork.");
    const blob = await response.blob();
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    el.setAttribute("href", data);
    el.removeAttributeNS("http://www.w3.org/1999/xlink", "href");
  }
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(copy));
}

const edges = ["left", "top", "right", "bottom"] as const;
const full = { left: 0, top: 0, right: 0, bottom: 0 };

export function AssetImageEditor({ source, artwork, title, busy, onSave }: {
  source?: string | undefined; artwork: RefObject<HTMLDivElement | null>; title: string; busy: boolean;
  onSave: (file: File) => Promise<boolean>;
}) {
  const [preview, setPreview] = useState("");
  const [trim, setTrim] = useState(full);
  const [file, setFile] = useState<File>();
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  function close() { setFile(undefined); setPreview(""); setTrim(full); setError(""); }
  async function save() {
    const image = img.current;
    if (!image?.naturalWidth) { setError("Wait for the image to load."); return; }
    setWorking(true);
    setError("");
    try {
      let result = file;
      if (!result || edges.some(edge => trim[edge] !== 0)) {
        const w = image.naturalWidth, h = image.naturalHeight;
        const width = w * (100 - trim.left - trim.right) / 100;
        const height = h * (100 - trim.top - trim.bottom) / 100;
        const scale = Math.min(1, 2000 / Math.max(width, height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Image editing is unavailable in this browser.");
        ctx.drawImage(image, w * trim.left / 100, h * trim.top / 100, width, height, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error("Could not export the crop.")), "image/webp", 0.88));
        result = new File([blob], title + (blob.type === "image/png" ? ".png" : ".webp"), { type: blob.type });
      }
      if (result.size > ASSET_MAX_BYTES) throw new Error("Choose a smaller image or trim it to fit 1 MB.");
      if (await onSave(result)) close();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not save this image."); }
    finally { setWorking(false); }
  }
  return <fieldset disabled={busy || working} className="space-y-3">
    <legend className="text-sm font-medium">Artwork</legend>
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" className="min-h-11" onClick={async () => {
        try { const url = await imageSource(source, artwork.current); close(); setPreview(url); }
        catch { setError("Could not open this artwork for cropping."); }
      }}>Crop artwork</Button>
      <Button variant="outline" className="min-h-11" onClick={() => input.current?.click()}>Replace image</Button>
      {!source && <Button variant="outline" className="min-h-11" onClick={async () => {
        try { const link = document.createElement("a"); link.href = await imageSource(source, artwork.current); link.download = title + ".svg"; link.click(); }
        catch { setError("Could not download the clip art."); }
      }}>Download clip art</Button>}
      <input hidden ref={input} type="file" aria-label="Replacement image" accept="image/png,image/jpeg,image/webp" onChange={e => {
        const next = e.target.files?.[0]; e.target.value = "";
        if (!next) return;
        if (!["image/png", "image/jpeg", "image/webp"].includes(next.type) || next.size > ASSET_MAX_BYTES || !next.size) {
          setError("Choose a PNG, JPEG or WebP up to 1 MB."); return;
        }
        setError(""); setTrim(full); setFile(next);
      }} />
    </div>
    {preview && <div className="space-y-3">
      <div className="flex justify-center bg-muted"><div className="relative inline-block">
        <img ref={img} src={preview} alt="Artwork crop preview" className="block max-h-56 max-w-full" onError={() => setError("Could not open this image.")} />
        <div aria-hidden className="pointer-events-none absolute border-2 border-dashed border-white outline outline-1 outline-black"
          style={{ inset: `${trim.top}% ${trim.right}% ${trim.bottom}% ${trim.left}%` }} />
      </div></div>
      <div className="grid grid-cols-2 gap-2">{edges.map((edge, i) => <label key={edge} className="text-sm capitalize">{edge} trim (%)
        <Input type="number" min={0} max={99 - trim[edges[(i+2)%4]!]} value={trim[edge]} onChange={e => {
          const value = Math.max(0, Math.min(99 - trim[edges[(i+2)%4]!], Number(e.target.value) || 0));
          setTrim({ ...trim, [edge]: value });
        }} /></label>)}</div>
      <div className="flex gap-2"><Button variant="outline" className="min-h-11" onClick={close}>Cancel edit</Button>
        <Button className="min-h-11" onClick={() => void save()}>Save artwork</Button></div>
    </div>}
    {error && <p role="alert">{error}</p>}
  </fieldset>;
}
