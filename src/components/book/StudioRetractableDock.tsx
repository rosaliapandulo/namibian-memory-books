import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronUp, PanelLeftClose, PanelLeftOpen, Pin, PinOff } from "lucide-react";
import "./studio-retractable-dock.css";

export function StudioRetractableDock({ position, label, text, children, onOpenChange, openRequest }: {
  position: "left" | "bottom";
  label: string; /** Shown on the trigger instead of the label. */ text?: string;
  children: ReactNode;
  onOpenChange?: (open: boolean) => void;
  openRequest?: number;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const open = pinned || expanded || (!dismissed && (hovered || focused));
  useEffect(() => { onOpenChange?.(open); }, [open, onOpenChange]);
  useEffect(() => { if (openRequest) { setExpanded(true); setDismissed(false); } }, [openRequest]);
  const side = position === "left";
  useEffect(() => {
    if (side || pinned || !open) return;
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && dock.current?.contains(event.target)) return;
      setExpanded(false);
      setHovered(false);
      setDismissed(true);
    };
    document.addEventListener("pointerdown", dismissOutside, true);
    return () => document.removeEventListener("pointerdown", dismissOutside, true);
  }, [open, pinned, side]);
  const Icon = side ? (open ? PanelLeftClose : PanelLeftOpen) : ChevronUp;
  const peek = (event: { pointerType: string }) => {
    if (event.pointerType === "mouse") setHovered(true);
  };
  const collapse = () => {
    setPinned(false);
    setExpanded(false);
    setDismissed(true);
  };

  const toggle = (
      <button
        type="button"
        className="studio-dock-trigger"
        ref={trigger}
        aria-label={label}
        title={`${expanded || pinned ? "Collapse" : "Open"} ${label.toLowerCase()}`}
        onPointerEnter={side ? peek : undefined}
        aria-controls={id}
        aria-expanded={open}
        onClick={() => {
          if (pinned || expanded) { collapse(); return; }
          setExpanded(true);
          setDismissed(false);
        }}
      ><Icon size={16} aria-hidden="true" /><span>{text ?? label}</span></button>
  );
  const pin = (
          <button
            type="button"
            aria-label={`Pin ${label.toLowerCase()}`}
            aria-pressed={pinned}
            className={side ? undefined : "studio-dock-pin"}
            title={!side ? (pinned ? "Unpin thumbnails" : "Pin thumbnails") : undefined}
            onClick={() => { setPinned(!pinned); setExpanded(!pinned); setDismissed(false); }}
          >{pinned ? <PinOff size={15} aria-hidden="true" /> : <Pin size={15} aria-hidden="true" />}{side && (pinned ? "Unpin" : "Pin")}</button>
  );

  return (
    <div
      ref={dock}
      className="studio-retractable-dock"
      data-position={position}
      data-pinned={pinned || undefined}
      data-open={open || undefined}
      onPointerEnter={side ? undefined : peek}
      onPointerLeave={(event) => {
        setHovered(false);
        if (!side && !pinned && event.pointerType === "mouse" && !focused) setExpanded(false);
        setDismissed(false);
      }}
      onFocus={(event) => {
        if ((event.target as HTMLElement).matches(":focus-visible")) setFocused(true);
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
        setFocused(false);
        if (!side && !pinned && !hovered) setExpanded(false);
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
      {side ? toggle : <div className="studio-dock-controls">{toggle}{open && pin}</div>}
      <div className="studio-dock-panel" id={id} hidden={!open}>
        {side && <div className="studio-dock-panel-heading">
          <span>{label}</span>
          {pin}
        </div>}
        {children}
      </div>
    </div>
  );
}
