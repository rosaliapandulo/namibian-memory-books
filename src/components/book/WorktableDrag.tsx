import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { DndContext, DragOverlay, KeyboardSensor, PointerSensor, pointerWithin, rectIntersection, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { Smile } from "lucide-react";
import { NamibiaClipart } from "./NamibiaClipart";
import { isNamibiaClipart, type CoverDecoration } from "@/lib/book/studio";

export type WorktablePoint = { x: number; y: number };
const art = [
  ["wc-wed-bouquet", "Bouquet"], ["wc-wed-dove", "Dove"], ["wc-trv-compass", "Compass"], ["wc-sossusvlei", "Dunes"],
] as const;

export function WorktableDrag({ children, enabled, place }: { children: ReactNode; enabled: boolean; place: (art: CoverDecoration, target?: string, point?: WorktablePoint) => void }) {
  return enabled ? <DragSurface place={place}>{children}</DragSurface> : children;
}
function DragSurface({ children, place }: { children: ReactNode; place: (art: CoverDecoration, target: string, point: WorktablePoint) => void }) {
  const [active, setActive] = useState<CoverDecoration | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor));
  const end = ({ active, over, activatorEvent, delta }: DragEndEvent) => {
    setActive(null);
    const id = active.data.current?.art;
    if (!over || !isNamibiaClipart(id) || typeof over.id !== "string" || !over.rect.width || !over.rect.height) return;
    const box = over.rect;
    const mouse = "clientX" in activatorEvent ? activatorEvent as PointerEvent : null;
    const pos = mouse
      ? { x: (mouse.clientX + delta.x - box.left) / box.width * 100, y: (mouse.clientY + delta.y - box.top) / box.height * 100 }
      : { x: 50, y: 50 };
    place(id, over.id, pos);
  };
  return <DndContext sensors={sensors} autoScroll={false} collisionDetection={(args) => args.pointerCoordinates ? pointerWithin(args) : rectIntersection(args)}
    onDragStart={({ active }) => { if (isNamibiaClipart(active.data.current?.art)) setActive(active.data.current?.art); }}
    onDragCancel={() => setActive(null)} onDragEnd={end}>
    {children}
    {typeof document !== "undefined" && createPortal(<DragOverlay dropAnimation={null}>
      {active && isNamibiaClipart(active) ? <span className="worktable-drag-preview"><NamibiaClipart id={active} /></span> : null}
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
