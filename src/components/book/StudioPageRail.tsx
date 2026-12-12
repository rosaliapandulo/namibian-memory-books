import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./studio-page-rail.css";

export function PageNumberJump({ current, count, onGo }: { current: number; count: number; onGo: (number: number) => void }) {
  const [editing, setEditing] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return <>
    <button ref={trigger} type="button" className="studio-page-number" aria-label={`Go to page, current page ${current}`}
      aria-expanded={editing} onClick={() => setEditing(!editing)}>Page {current}</button>
    {editing && <form className="studio-page-jump" onKeyDown={(event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        trigger.current?.focus();
        setEditing(false);
      }
    }} onSubmit={(event) => {
      event.preventDefault();
      const value = Number(new FormData(event.currentTarget).get("page"));
      if (!Number.isInteger(value) || value < 1 || value > count) return;
      trigger.current?.focus();
      setEditing(false);
      onGo(value);
    }}>
      <label>Page (1–{count})<input autoFocus type="number" name="page" min={1} max={count} step={1} required
        defaultValue={current} inputMode="numeric" onFocus={(event) => event.target.select()} /></label>
      <button type="submit">Go</button>
    </form>}
  </>;
}

/** ‹  previous · current · next  ›  |  add page, reorganize */
export function StudioPageRail({ aspect, previous, next, actions, children }: {
  aspect: number;
  previous: ReactNode;
  next: ReactNode;
  actions: ReactNode;
  /** The three page slots, current one in the middle. */
  children: ReactNode;
}) {
  return (
    <nav className="studio-page-rail" aria-label="Book page thumbnails" style={{ "--thumb-aspect": aspect } as CSSProperties}>
      {previous}
      <div className="studio-page-rail-pages">{children}</div>
      {next}
      <div className="studio-page-rail-actions">{actions}</div>
    </nav>
  );
}
