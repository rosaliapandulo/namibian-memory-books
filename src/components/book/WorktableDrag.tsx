import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { DndContext, DragOverlay, KeyboardSensor, PointerSensor, pointerWithin, rectIntersection, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { Image, Plus, Smile } from "lucide-react";
import { NamibiaClipart } from "./NamibiaClipart";
import { isNamibiaClipart, type CoverDecoration } from "@/lib/book/studio";

export type TrayPhoto = { id: string; url: string; name: string };
type PhotoPlace = (id: string, target?: string, point?: WorktablePoint) => void;
export type WorktablePoint = { x: number; y: number };
const art = [
  ["wc-wed-bouquet", "Bouquet"], ["wc-wed-dove", "Dove"], ["wc-trv-compass", "Compass"], ["wc-sossusvlei", "Dunes"],
] as const;

export function WorktableDrag({ children, enabled, place, placePhoto }: { children: ReactNode; enabled: boolean; placePhoto: PhotoPlace; place: (art: CoverDecoration, target?: string, point?: WorktablePoint) => void }) {
  return enabled ? <DragSurface place={place} placePhoto={placePhoto}>{children}</DragSurface> : children;
}
function DragSurface({ children, place, placePhoto }: { children: ReactNode; placePhoto: PhotoPlace; place: (art: CoverDecoration, target: string, point: WorktablePoint) => void }) {
  const [active, setActive] = useState<{ art?: CoverDecoration; photo?: TrayPhoto } | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));
  const end = ({ active, over, activatorEvent, delta }: DragEndEvent) => {
    setActive(null);
    const id = active.data.current?.art;
    const photo = active.data.current?.photo as TrayPhoto | undefined;
    if (!over || (!photo && !isNamibiaClipart(id)) || typeof over.id !== "string" || !over.rect.width || !over.rect.height) return;
    const box = over.rect;
    const mouse = "clientX" in activatorEvent ? activatorEvent as PointerEvent : null;
    const pos = mouse
      ? { x: (mouse.clientX + delta.x - box.left) / box.width * 100, y: (mouse.clientY + delta.y - box.top) / box.height * 100 }
      : { x: 50, y: 50 };
    if (photo) placePhoto(photo.id, over.id, pos); else if (isNamibiaClipart(id)) place(id, over.id, pos);
  };
  return <DndContext sensors={sensors} autoScroll={false} collisionDetection={(args) => args.pointerCoordinates ? pointerWithin(args) : rectIntersection(args)}
    onDragStart={({ active }) => { const data = active.data.current; if (data?.photo) setActive({ photo: data.photo }); else if (isNamibiaClipart(data?.art)) setActive({ art: data?.art }); }}
    onDragCancel={() => setActive(null)} onDragEnd={end}>
    {children}
    {typeof document !== "undefined" && createPortal(<DragOverlay dropAnimation={null}>
      {active?.photo ? <span className="worktable-drag-preview"><img src={active.photo.url} alt="" /></span> : isNamibiaClipart(active?.art) ? <span className="worktable-drag-preview"><NamibiaClipart id={active.art} /></span> : null}
    </DragOverlay>, document.body)}
  </DndContext>;
}

export function WorktableDrop({ id, cover }: { id: string; cover?: boolean }) {
  const { isOver, setNodeRef, active } = useDroppable({ id });
  return <span ref={setNodeRef} aria-hidden="true" className="worktable-drop" data-cover={cover || undefined} data-drop-active={!!active || undefined} data-drop-over={isOver || undefined} />;
}
function ArtTile({ artId, name, onPick }: { artId: (typeof art)[number][0]; name: string; onPick: () => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: artId, data: { art: artId } });
  return <button ref={setNodeRef} type="button" className="worktable-art-tile" data-dragging={isDragging || undefined}
    {...attributes} {...listeners} onClick={onPick} aria-label={`Place ${name}`}>
    <NamibiaClipart id={artId} /><span>{name}</span>
  </button>;
}
export function WorktableTray({ onPick }: { onPick: (art: CoverDecoration) => void }) {
  return <details className="worktable-tray">
    <summary><Smile aria-hidden="true" size={16} />Clip art tray</summary>
    <div className="worktable-tray-body"><p>Drag onto the book, or tap to place.</p><div className="worktable-tiles">
      {art.map(([id, name]) => <ArtTile key={id} artId={id} name={name} onPick={() => onPick(id)} />)}
    </div></div>
  </details>;
}

export type PhotoLocation = { target: "front" | "back" | "pages"; label: string; index?: number };
function PhotoTile({ photo, onPick }: { photo: TrayPhoto; onPick: () => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: "photo:" + photo.id, data: { photo } });
  return <button ref={setNodeRef} type="button" className="worktable-photo-tile" data-dragging={isDragging || undefined}
    {...attributes} {...listeners} onClick={onPick} aria-label={"Place " + photo.name} title={photo.name}>
    <img src={photo.url} alt="" draggable={false} loading="lazy" decoding="async" /><span>{photo.name}</span>
  </button>;
}
export function WorktablePhotos({ photos, usage, onPick, onJump, onUpload }: {
  photos: TrayPhoto[]; usage: ReadonlyMap<string, PhotoLocation[]>; onPick: PhotoPlace; onJump: (location: PhotoLocation) => void;
  onUpload?: ((files: File[]) => string[]) | undefined;
}) {
  const [unusedOnly, setUnusedOnly] = useState(false);
  const unused = photos.filter(p => !usage.has(p.id));
  const shown = unusedOnly ? unused : photos;
  return <details className="worktable-tray worktable-photos">
    <summary><Image aria-hidden="true" size={16} />Photo tray{photos.length > 0 && <span className="worktable-unused-count">{unused.length} unused</span>}</summary>
    <div className="worktable-tray-body">
      <div className="worktable-photo-tabs" role="group" aria-label="Filter tray photos">
        <button type="button" aria-pressed={!unusedOnly} onClick={() => setUnusedOnly(false)}>All photos</button>
        <button type="button" aria-pressed={unusedOnly} onClick={() => setUnusedOnly(true)}>Unused ({unused.length})</button>
        {onUpload && <label><Plus size={15} aria-hidden="true" /> Add photos <input type="file" accept="image/*" multiple aria-label="Add photos to tray" onChange={e => { const files = Array.from(e.currentTarget.files ?? []).filter(f => f.type.startsWith("image/")); if (files.length) onUpload(files); e.currentTarget.value = ""; }} /></label>}
      </div>
      {shown.length ? <>
        <p>Drag onto a page, or tap to place. Existing photos stay put.</p>
        <div className="worktable-photo-strip" aria-label="Photos available to place">
          {shown.map(photo => {
            const locations = usage.get(photo.id);
            return <div key={photo.id} className="worktable-photo-card">
              <PhotoTile photo={photo} onPick={() => onPick(photo.id)} />
              {locations?.length ? <button type="button" className="worktable-photo-location" aria-label={"Go to " + locations[0]!.label + " for " + photo.name} title={locations.map(l => l.label).join(", ")} onClick={() => onJump(locations[0]!)}>{locations[0]!.label}{locations.length > 1 ? " +" + (locations.length - 1) : ""}</button> : <span className="worktable-photo-location">Unused</span>}
            </div>;
          })}
        </div>
      </> : <p>{photos.length ? "All your photos are in the book." : "Add photos to start placing them."}</p>}
    </div>
  </details>;
}