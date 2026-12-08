import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronRight, ChevronUp, Pin } from "lucide-react";
import "./studio-retractable-dock.css";

export function StudioRetractableDock({ position, label, children, onOpenChange, openRequest }: {
  position: "left" | "bottom";
  label: string;
  children: ReactNode;
  onOpenChange?: (open: boolean) => void;
  openRequest?: number;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const open = pinned || expanded || (!dismissed && (hovered || focused));
  useEffect(() => { onOpenChange?.(open); }, [open, onOpenChange]);
  useEffect(() => { if (openRequest) { setExpanded(true); setDismissed(false); } }, [openRequest]);
  const Icon = position === "left" ? ChevronRight : ChevronUp;

  return (
    <div
      className="studio-retractable-dock"
      data-position={position}
      data-pinned={pinned || undefined}
      data-open={open || undefined}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => { setHovered(false); setDismissed(false); }}
      onFocus={(event) => {
        if ((event.target as HTMLElement).matches(":focus-visible")) setFocused(true);
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
        setFocused(false);
        setDismissed(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open || pinned) return;
        event.preventDefault();
        event.stopPropagation();
        setExpanded(false);
        setDismissed(true);
        trigger.current?.focus();
      }}
    >
      <button
        type="button"
        className="studio-dock-trigger"
        ref={trigger}
        aria-label={label}
        aria-controls={id}
        aria-expanded={open}
        onClick={() => {
          if (pinned) return;
          setExpanded(!expanded);
          setDismissed(expanded);
        }}
      ><Icon size={16} aria-hidden="true" /><span>{label}</span></button>
      <div className="studio-dock-panel" id={id} hidden={!open}>
        <div className="studio-dock-panel-heading">
          <span>{label}</span>
          <button
            type="button"
            aria-label={`Pin ${label.toLowerCase()}`}
            aria-pressed={pinned}
            onClick={() => { setPinned(!pinned); setExpanded(!pinned); setDismissed(false); }}
          ><Pin size={15} aria-hidden="true" />{pinned ? "Unpin" : "Pin"}</button>
        </div>
        {children}
      </div>
    </div>
  );
}
