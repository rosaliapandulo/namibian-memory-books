import type { ReactElement } from "react";
import { Crop, Ellipsis, ImagePlus, RotateCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export type FrameAction = "pick" | "crop" | "rotate" | "remove";

export function PhotoFrameActions({ children, selected, filled, x, y, w, onAction }: {
  children: ReactElement; selected: boolean; filled: boolean; x: number; y: number; w: number;
  onAction: (a: FrameAction) => void;
}) {
  const options = [
    ...(filled ? [{ id: "crop", label: "Crop photo", Icon: Crop }, { id: "rotate", label: "Rotate 90°", Icon: RotateCw }] as const : []),
    { id: "pick", label: filled ? "Replace photo" : "Add photo", Icon: ImagePlus },
    { id: "remove", label: "Remove frame", Icon: Trash2 },
  ] as const;
  return <>
    <ContextMenu modal={false}>
      <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
      <ContextMenuContent className="z-[80] min-w-40" onClick={(e) => e.stopPropagation()}>
        {options.map(({ id, label, Icon }) => <ContextMenuItem key={id} onSelect={() => onAction(id)}><Icon size={15} />{label}</ContextMenuItem>)}
      </ContextMenuContent>
    </ContextMenu>
    {selected && <div role="group" aria-label="Selected frame actions" className="absolute z-[81] flex items-center gap-0.5 rounded-full border border-border bg-card p-0.5 text-foreground shadow-md"
      style={{ top: `clamp(2px, ${y}%, calc(100% - 44px))`, left: `clamp(2px, calc(${x + w}% - ${filled ? 88 : 101}px), calc(100% - ${filled ? 88 : 101}px))` }}
      onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
      <Button type="button" variant="ghost" size="sm" className="h-8 rounded-full px-2 [@media(pointer:coarse)]:h-10" onClick={() => onAction(filled ? "crop" : "pick")}>{filled ? <Crop /> : <ImagePlus />}{filled ? "Crop" : "Add"}</Button>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild><Button type="button" variant="ghost" size="icon-sm" className="rounded-full [@media(pointer:coarse)]:size-10" aria-label="More frame options"><Ellipsis /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="z-[90] min-w-40" onClick={(e) => e.stopPropagation()}>
          {options.map(({ id, label, Icon }) => <DropdownMenuItem key={id} onSelect={() => onAction(id)}><Icon size={15} />{label}</DropdownMenuItem>)}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>}
  </>;
}
