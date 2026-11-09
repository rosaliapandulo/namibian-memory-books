import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/create")({
  head: () => ({
    meta: [
      { title: "Start your book — Namibian Memory Books" },
      { name: "description", content: "Start your personalised photo book with a title and your favourite photos." },
      { property: "og:title", content: "Start your book — Namibian Memory Books" },
      { property: "og:description", content: "Choose a title and add photos to your personalised memory book." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CreateBookPage,
});

type PhotoPreview = { id: string; name: string; url: string };

function CreateBookPage() {
  const [title, setTitle] = useState("");
  const [photos, setPhotos] = useState<PhotoPreview[]>([]);
  const [error, setError] = useState("");
  const urls = useRef(new Set<string>());

  useEffect(() => {
    const activeUrls = urls.current;
    return () => {
      activeUrls.forEach((url) => URL.revokeObjectURL(url));
      activeUrls.clear();
    };
  }, []);

  return (
    <section className="container-page py-10 md:py-16">
      <h1 className="text-4xl sm:text-5xl">Start your book</h1>
      <p className="mt-3 text-sm text-muted-foreground">Photos stay in this browser tab. This first version does not save your book; leaving or refreshing clears it.</p>
      <div className="mt-8 max-w-xl space-y-6">
        <div className="space-y-2">
          <Label htmlFor="book-title">Book title</Label>
          <Input id="book-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="My favourite memories" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="book-photos">Add photos</Label>
          <Input
            id="book-photos"
            type="file"
            accept="image/*"
            multiple
            className="h-auto min-h-10 max-w-full"
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);
              const images = files.filter((file) => file.type.startsWith("image/"));
              setError(images.length < files.length ? "Please choose image files only." : "");
              const added = images.map((file) => {
                const url = URL.createObjectURL(file);
                urls.current.add(url);
                return { id: crypto.randomUUID(), name: file.name, url };
              });
              setPhotos((current) => [...current, ...added]);
              event.target.value = "";
            }}
          />
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        </div>
      </div>
      <div className="mt-10 border-t border-border pt-6">
        <h2 className="break-words text-2xl">{title.trim() || "Your photos"}</h2>
        <p aria-live="polite" className="mt-2 text-sm text-muted-foreground">{photos.length} photos added</p>
        {photos.length === 0 ? (
          <p className="mt-6 text-muted-foreground">No photos added yet.</p>
        ) : (
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {photos.map((photo) => (
              <li key={photo.id} className="min-w-0 overflow-hidden rounded-md border border-border bg-card">
                <img src={photo.url} alt={photo.name} className="aspect-square w-full object-contain bg-muted" />
                <div className="flex items-center gap-2 p-3">
                  <span className="min-w-0 flex-1 break-all text-sm">{photo.name}</span>
                  <Button variant="ghost" size="icon" aria-label={`Remove ${photo.name}`} title={`Remove ${photo.name}`} onClick={() => {
                    URL.revokeObjectURL(photo.url);
                    urls.current.delete(photo.url);
                    setPhotos((current) => current.filter((item) => item.id !== photo.id));
                  }}><Trash2 /></Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}