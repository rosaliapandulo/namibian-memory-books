import type { CSSProperties, ReactNode } from "react";
import "./studio-page-rail.css";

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
