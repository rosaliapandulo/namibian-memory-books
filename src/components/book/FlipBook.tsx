import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { ChevronLeft, ChevronRight, List, Volume2, VolumeX, ZoomIn, ZoomOut, Play, Pause, SlidersHorizontal, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { StudioCoverView, StudioPageView } from "./StudioBook";
import { pageNumberFor } from "@/lib/book/page-extras";
import { spreadHalf } from "@/lib/book/spread";
import { describeSheet, flipLabel, flipSheets, visibleSheetIndexes, type FlipSheet } from "@/lib/book/flip-pages";
import { loadPageFlip, type PageFlipApi } from "@/lib/book/page-flip-loader";
import type { StudioDesign } from "@/lib/book/studio";
import type { RenderImage } from "@/lib/book/types";
import { cn } from "@/lib/utils";
import { createPaperFoley } from "./paper-foley";
import "./flipbook-reader.css";
import { useBookFlow } from "./useBookFlow";
import { PageShape } from "./page-shape";
import { trimAspect } from "@/lib/book/trims";
import { ReadToMe, type ReadToMeHandle } from "./ReadToMe";
import { hasNarration } from "@/lib/narration/data";

const MANUAL_TURN_WINDOW_MS = 1500;

const prefersReducedMotion = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Each sheet is drawn in its own React root, so the page shape is given again here. */
function SheetView(props: { sheet: FlipSheet; design: StudioDesign; images: Record<string, RenderImage>; coverIllustration?: string | undefined }) {
  return <PageShape sizeId={props.design.sizeId}><SheetBody {...props} /></PageShape>;
}

function SheetBody({ sheet, design, images, coverIllustration }: { sheet: FlipSheet; design: StudioDesign; images: Record<string, RenderImage>; coverIllustration?: string | undefined }) {
  const flow = useBookFlow(design);
  if (sheet.kind === "front" && coverIllustration) return <div className="book-page w-full bg-secondary" style={{ aspectRatio: String(trimAspect(design.sizeId)) }}><img src={coverIllustration} className="size-full object-contain" alt="Linen Hardcover cover illustration" /></div>;
  if (sheet.kind === "page") return <StudioPageView palette={design.palette} flow={flow} language={design.language} font={design.front.font} page={design.pages[sheet.index]!} images={images} pageNumber={pageNumberFor(design, sheet.index)} spreadHalf={spreadHalf(design, sheet.index)} />;
  if (sheet.kind === "blank") return <div className="book-page w-full" style={{ aspectRatio: String(trimAspect(design.sizeId)), background: "var(--studio-paper)" }} />;
  return <StudioCoverView palette={design.palette} flow={flow} language={design.language} cover={sheet.kind === "front" ? design.front : design.back} images={images} binding={design.binding} coverStock={design.coverStock} linen={design.linen} isBack={sheet.kind === "back"} />;
}

type Props = {
  seated?: boolean;
  /** Show one large page, not a spread, while the screen is held upright. */
  singleWhenUpright?: boolean;
  design: StudioDesign;
  images: Record<string, RenderImage>;
  /** An illustrated front for a shop sample only. Never used for drafts or print. */
  coverIllustration?: string | undefined;
  /** Shown if the page-turn engine cannot load (blocked script, very old browser). */
  fallback?: ReactNode;
  /** Turn a few pages by itself while the book is on screen (home page). Stops at the first touch. */
  autoplay?: boolean;
  /** With autoplay on, start the tour by itself (default). Set false to show the Play tour control but wait for the visitor. */
  autoStart?: boolean;
  label?: string;
  className?: string;
  /** Optional footer owned by the sample dialog. Other readers retain their inline controls. */
  controlsContainer?: HTMLElement | null;
  extraReadingTools?: React.ReactNode;
  /** Sheet the book opens on (0 is the front cover). */
  initialPosition?: number;
  /** Told whenever the visitor turns to a new place: the first visible sheet and the sheet count. */
  onPositionChange?: ((position: number, total: number) => void) | undefined;
  /** Ask the book to turn to a sheet (negative means the back cover). Each request needs a new id. */
  jump?: { to: number; id: number };
};

/**
 * A book that turns pages: drag or swipe a corner, use the arrows or the keyboard. Pages are drawn by the same
 * renderer as the editor, so this is what will be printed. Also has a plain-text list view, zoom with pinch,
 * and optional page sound. Respects reduced motion (no autoplay, much shorter turns).
 */
export function FlipBook({ design, images, coverIllustration, fallback, autoplay = false, autoStart = true, label = "Book preview", className, initialPosition = 0, onPositionChange, jump, controlsContainer, extraReadingTools, seated = false, singleWhenUpright = false }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const bedRef = useRef<HTMLDivElement>(null);
  const pageListRef = useRef<HTMLOListElement>(null);
  const toolsSummaryRef = useRef<HTMLElement>(null);
  const zoomOpenerRef = useRef<HTMLElement | null>(null);
  const aspect = trimAspect(design.sizeId);
  const pf = useRef<PageFlipApi | null>(null);
  const drawRef = useRef<((centre: number) => void) | null>(null);
  const lastTap = useRef<{ t: number; x: number; y: number } | null>(null);
  const audio = useRef<ReturnType<typeof createPaperFoley> | null>(null);
  const manualTurnUntil = useRef(0);
  const pointerOnBook = useRef<number | null>(null);
  const seatedPress = useRef<{ id: number; x: number; y: number } | null>(null);
  const soundRef = useRef(false);
  const readRef = useRef<ReadToMeHandle>(null);
  const tour = useRef<{ on: boolean; step: number; timer: ReturnType<typeof setTimeout> | null }>({ on: false, step: 0, timer: null });
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [position, setPosition] = useState(0);
  const [orientation, setOrientation] = useState<"landscape" | "portrait">("landscape");
  const [listOn, setListOn] = useState(false);
  const [sound, setSound] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [tourOn, setTourOn] = useState(false);
  const sheets = flipSheets(design);
  const total = sheets.length;
  // Callers often rebuild the images map on every render; the book is rebuilt only when a picture really changes.
  const imagesRef = useRef(images);
  imagesRef.current = images;
  const imagesKey = Object.values(images).map((i) => `${i.id}:${i.url}`).join("|");
  const startRef = useRef(initialPosition);
  const [upright, setUpright] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.("(orientation: portrait)").matches);
  useEffect(() => {
    const query = window.matchMedia?.("(orientation: portrait)");
    const update = () => setUpright(!!query?.matches);
    query?.addEventListener?.("change", update);
    return () => query?.removeEventListener?.("change", update);
  }, []);
  const single = singleWhenUpright && upright;
  const changedRef = useRef(onPositionChange);
  changedRef.current = onPositionChange;

  useEffect(() => {
    const release = (event: PointerEvent) => {
      if (event.pointerId !== pointerOnBook.current) return;
      pointerOnBook.current = null;
      manualTurnUntil.current = event.type === "pointerup" ? performance.now() + MANUAL_TURN_WINDOW_MS : 0;
    };
    window.addEventListener("pointerup", release, true);
    window.addEventListener("pointercancel", release, true);
    return () => {
      window.removeEventListener("pointerup", release, true);
      window.removeEventListener("pointercancel", release, true);
      audio.current?.dispose();
    };
  }, []);

  const toggleSound = () => {
    const enabled = !soundRef.current;
    soundRef.current = enabled;
    setSound(enabled);
    if (enabled) (audio.current ??= createPaperFoley()).enable();
    else audio.current?.mute();
  };

  const stopTour = useCallback(() => {
    const t = tour.current;
    t.on = false;
    if (t.timer) clearTimeout(t.timer);
    setTourOn(false);
  }, []);

  /* Build the engine whenever the book itself changes. The engine moves the page elements around, so each
     page is rendered by its own small React root and the engine only ever sees plain elements. */
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let geometryObserver: ResizeObserver | undefined;
    const roots: Root[] = [];
    const wrap = document.createElement("div");
    host.appendChild(wrap);
    setState("loading");
    loadPageFlip().then(async (PageFlip) => {
      if (cancelled) return;
      const sheetList = flipSheets(design);
      const drawn = new Set<number>();
      const draw = (i: number) => { if (drawn.has(i) || !roots[i]) return; drawn.add(i); roots[i]!.render(<SheetView sheet={sheetList[i]!} design={design} images={imagesRef.current} coverIllustration={coverIllustration} />); };
      /* Only the sheets near the visitor's place are drawn, so only their photos are downloaded; the rest wait as blank paper. */
      const drawNear = (centre: number) => { for (let i = Math.max(0, centre - 3); i <= Math.min(sheetList.length - 1, centre + 4); i++) draw(i); };
      drawRef.current = drawNear;
      const elements = sheetList.map((sheet) => {
        const el = document.createElement("div");
        el.className = "flip-page";
        el.dataset["materialSheet"] = sheet.kind;
        if (sheet.kind === "front" || sheet.kind === "back") el.setAttribute("data-density", "hard");
        const root = createRoot(el);
        roots.push(root);
        root.render(<div className="book-page w-full" style={{ aspectRatio: String(aspect), background: "var(--studio-paper)" }} />);
        wrap.appendChild(el);
        return el;
      });
      draw(0); drawNear(Math.min(startRef.current, sheetList.length - 1));
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      if (cancelled) return;
      const reduced = prefersReducedMotion();
      // The engine shows one page when the space is narrower than two minimum pages. It also applies the
      // minimum as a CSS min-width, so stay safely under the space available.
      const room = host.clientWidth;
      const minWidth = single && room ? Math.floor(room * 0.6) : Math.round(180 * aspect);
      const api = new PageFlip(wrap, {
        width: Math.round(400 * aspect), height: 400, size: "stretch", minWidth, maxWidth: Math.max(Math.round(700 * aspect), room), minHeight: 180, maxHeight: single ? Math.max(700, Math.ceil(room / aspect)) : 700,
        showCover: true, maxShadowOpacity: 0.20, drawShadow: true, flippingTime: reduced ? 160 : 620, usePortrait: true,
        startZIndex: 0, autoSize: true, mobileScrollSupport: false, swipeDistance: 24, clickEventForward: true, showPageCorners: true,
      });
      api.loadFromHTML(elements);
      const measuredApi = api as PageFlipApi & { getBoundsRect?: () => { left: number; top: number; pageWidth: number; height: number } };
      const syncBookBed = () => {
        const rect = measuredApi.getBoundsRect?.();
        const bed = bedRef.current;
        if (!bed || !rect || !(rect.pageWidth > 0 && rect.height > 0)) return;
        bed.style.setProperty("--paper-left", rect.left + "px");
        bed.style.setProperty("--paper-top", rect.top + "px");
        bed.style.setProperty("--paper-width", rect.pageWidth + "px");
        bed.style.setProperty("--paper-height", rect.height + "px");
        bed.parentElement?.style.setProperty("--paper-clearance", Math.max(0, rect.top + rect.height - bed.clientHeight) + "px");
      };
      api.on("init", syncBookBed);
      api.on("update", syncBookBed);
      if (bedRef.current && "ResizeObserver" in window) {
        geometryObserver = new ResizeObserver(() => {
          api.update(); // also after leaving the table, so no stale page size is left behind
          syncBookBed();
        });
        geometryObserver.observe(bedRef.current);
      }
      api.on("changeState", (event) => {
        if (bedRef.current) bedRef.current.dataset["turning"] = String(event.data !== "read");
      });
      // The engine also emits "flip" for initialization, resizing and programmatic jumps.
      // Compare the previous spread and consume one fresh manual intent for a committed turn.
      let previous = api.getCurrentPageIndex();
      let initialized = false;
      api.on("flip", (e) => {
        const nextPosition = Number(e.data);
        if (nextPosition !== previous) {
          const manual = manualTurnUntil.current > performance.now() && !tour.current.on;
          manualTurnUntil.current = 0;
          if (manual && soundRef.current) {
            const hardcover = design.binding !== "softcover" &&
              (previous === 0 || nextPosition === 0 || previous === elements.length - 1 || nextPosition === elements.length - 1);
            audio.current?.turn(hardcover, nextPosition < previous);
          }
        }
        const changed = previous !== nextPosition;
        previous = nextPosition;
        startRef.current = nextPosition; // a rebuild (turning the tablet) keeps this page
        drawNear(nextPosition);
        setPosition(nextPosition);
        setOrientation(api.getOrientation());
        syncBookBed();
        if (initialized && changed) changedRef.current?.(nextPosition, elements.length);
      });
      api.on("changeOrientation", () => {
        manualTurnUntil.current = 0;
        setOrientation(api.getOrientation());
        syncBookBed();
      });
      pf.current = api;
      if (startRef.current > 0) { try { api.turnToPage(Math.min(startRef.current, elements.length - 1)); } catch { /* stay on the cover */ } }
      setPosition(api.getCurrentPageIndex());
      setOrientation(api.getOrientation());
      syncBookBed();
      if (bedRef.current) bedRef.current.dataset["turning"] = "false";
      initialized = true;
      setState("ready");
    }).catch(() => { if (!cancelled) setState("failed"); });
    return () => {
      cancelled = true;
      geometryObserver?.disconnect();
      try { pf.current?.destroy(); } catch { /* already gone */ }
      pf.current = null;
      queueMicrotask(() => roots.forEach((r) => r.unmount()));
      host.replaceChildren();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [design, imagesKey, coverIllustration, single]);

  /* Turn to a sheet when the parent asks (for example a thumbnail was chosen next to the book). */
  const lastJump = useRef(jump?.id ?? 0);
  useEffect(() => {
    if (!jump || jump.id === lastJump.current || state !== "ready") return;
    lastJump.current = jump.id;
    const api = pf.current;
    if (!api) return;
    const target = jump.to < 0 ? total - 1 : Math.min(jump.to, total - 1);
    if (visibleSheetIndexes(api.getCurrentPageIndex(), total, api.getOrientation()).includes(target)) return;
    stopTour();
    manualTurnUntil.current = 0;
    drawRef.current?.(target);
    api.flip(target);
  }, [jump, state, total, stopTour]);

  /* The optional tour: a few pages turn by themselves while the book is on screen, then it waits. */
  useEffect(() => {
    if (!autoplay || !autoStart || state !== "ready" || prefersReducedMotion() || !("IntersectionObserver" in window) || !hostRef.current) return;
    const t = tour.current;
    t.on = true; t.step = 0; setTourOn(true);
    const tick = () => {
      const api = pf.current;
      if (!api || !t.on) return;
      if (t.step < 6) { api.flipNext(); t.step++; t.timer = setTimeout(tick, 2300); }
      else if (t.step === 6) { t.step++; t.timer = setTimeout(() => { if (t.on) { api.flip(0); t.timer = setTimeout(stopTour, 2000); } }, 1800); }
    };
    const io = new IntersectionObserver((entries) => {
      if (t.timer) clearTimeout(t.timer);
      if (entries[0]?.isIntersecting && t.on && t.step < 7 && !document.hidden) t.timer = setTimeout(tick, 900);
    }, { threshold: 0.5 });
    io.observe(hostRef.current);
    const onHide = () => { if (document.hidden) stopTour(); };
    document.addEventListener("visibilitychange", onHide);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", onHide); if (t.timer) clearTimeout(t.timer); t.on = false; };
  }, [autoplay, autoStart, state, stopTour]);

  const step = (forward: boolean) => {
    const api = pf.current;
    if (!api || state !== "ready" || listOn) return;
    const current = api.getCurrentPageIndex();
    if (forward ? current >= total - 1 : current <= 0) return;
    stopTour();
    manualTurnUntil.current = performance.now() + MANUAL_TURN_WINDOW_MS;
    if (soundRef.current) audio.current?.enable();
    if (forward) api.flipNext();
    else api.flipPrev();
  };
  const next = () => step(true);
  const prev = () => step(false);
  const goTo = (i: number) => { toolsSummaryRef.current?.focus(); stopTour(); manualTurnUntil.current = 0; drawRef.current?.(i); setListOn(false); window.setTimeout(() => { try { pf.current?.update(); pf.current?.turnToPage(i); setPosition(i); } catch { /* engine resizing */ } }, 60); };
  const showList = (on: boolean) => { if (!on) toolsSummaryRef.current?.focus(); stopTour(); manualTurnUntil.current = 0; setListOn(on); if (!on) window.setTimeout(() => { try { pf.current?.update(); } catch { /* engine resizing */ } }, 60); };
  useEffect(() => {
    if (!listOn) return;
    const list = pageListRef.current;
    (list?.querySelector<HTMLButtonElement>("[aria-current='page']") ?? list?.querySelector("button"))?.focus();
  }, [listOn]);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.target instanceof HTMLElement && /^(input|textarea|select)$/i.test(e.target.tagName)) return;
    // Space reads the page aloud when the book has recordings (a focused button keeps its own Space).
    if (e.key === " " && hasNarration(design.narration) && !(e.target instanceof HTMLElement && /^(button|a|summary)$/i.test(e.target.tagName))) { e.preventDefault(); readRef.current?.toggle(); return; }
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented || e.repeat) return;
    if (e.key === "ArrowRight") { e.preventDefault(); next(); } else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
  };

  /* zoom: pinch with two fingers, drag with the mouse, one finger scrolls */
  const pinch = useRef<{ d: number; s: number } | null>(null);
  const dist = (t: React.TouchList) => Math.hypot(t[0]!.clientX - t[1]!.clientX, t[0]!.clientY - t[1]!.clientY);
  /* Double-click or double-tap the book to zoom in; double-tap again inside the zoom to come back out. */
  const openZoom = () => { if (state !== "ready" || listOn) return; zoomOpenerRef.current = toolsSummaryRef.current; stopTour(); setZoom(2); setZoomOpen(true); };
  const onBookTouchEnd = (e: React.TouchEvent) => {
    const t = e.changedTouches[0]; if (!t) return;
    const before = lastTap.current, now = Date.now();
    if (before && now - before.t < 320 && Math.hypot(before.x - t.clientX, before.y - t.clientY) < 24) { lastTap.current = null; openZoom(); }
    else lastTap.current = { t: now, x: t.clientX, y: t.clientY };
  };
  const labelText = flipLabel(position, total, orientation);
  const inView = visibleSheetIndexes(position, total, orientation);
  const progress = state === "ready" && total > 1 ? (inView[inView.length - 1] ?? position) / (total - 1) : 0;
  const readIds = inView.flatMap((i) => { const sh = sheets[i]; return sh?.kind === "page" && design.pages[sh.index] ? [design.pages[sh.index]!.id] : []; });
  const shift = state === "ready" && orientation === "landscape" ? (position <= 0 ? "-25%" : position >= total - 1 ? "25%" : "0") : "0";

  const readingPosition = (
    <div className="flipbook-reader-place" aria-label="Reading position">
      <span className="flipbook-reader-location" role="status" aria-live="polite">{state === "ready" ? labelText : "Opening book"}</span>
      <span className="flipbook-reader-track" aria-hidden="true"><span style={{ width: (progress * 100) + "%" }} /></span>
    </div>
  );
  const readingTools = (
    <div className="flipbook-reader-tools">
      <details className="flipbook-reader-disclosure" onClick={extraReadingTools ? (event) => { if (event.target instanceof Element && event.target.closest("[data-close-reading-tools]")) event.currentTarget.open = false; } : undefined}>
        <summary ref={toolsSummaryRef} className="flipbook-reader-summary">
          <SlidersHorizontal aria-hidden="true" />
          <span>Reading tools</span>
          <ChevronDown aria-hidden="true" />
        </summary>
        <div className="flipbook-reader-options" role="group" aria-label="Reading tools">
          <Button type="button" variant="ghost" className="h-11 rounded-lg" aria-pressed={listOn} onClick={() => showList(!listOn)}><List aria-hidden="true" />Page list</Button>
          <Button type="button" variant="ghost" className="h-11 rounded-lg" disabled={state !== "ready" || listOn} onClick={(event) => { zoomOpenerRef.current = event.currentTarget; stopTour(); setZoom(1); setZoomOpen(true); }}><ZoomIn aria-hidden="true" />Zoom</Button>
          <Button type="button" variant="ghost" className="h-11 rounded-lg aria-pressed:bg-primary/10" aria-pressed={sound} disabled={state !== "ready" || listOn} onClick={toggleSound}>{sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}Page-turn sound</Button>
          {extraReadingTools}
        </div>
      </details>
      {autoplay && !prefersReducedMotion() && (
        <Button type="button" variant="outline" className="h-11 rounded-full" aria-pressed={tourOn} onClick={() => {
          if (tourOn) { stopTour(); return; }
          manualTurnUntil.current = 0;
          const t = tour.current; t.on = true; t.step = 0; setTourOn(true); pf.current?.flip(0);
          t.timer = setTimeout(function tick() {
            const api = pf.current; if (!api || !t.on) return;
            if (t.step < 6) { api.flipNext(); t.step++; t.timer = setTimeout(tick, 2300); }
            else { t.timer = setTimeout(stopTour, 1500); }
          }, 1400);
        }}>{tourOn ? <Pause /> : <Play />}{tourOn ? "Pause tour" : "Play tour"}</Button>
      )}
      {hasNarration(design.narration) && state === "ready" && !listOn && <ReadToMe ref={readRef} design={design} pageIds={readIds} getRoot={() => hostRef.current} />}
    </div>
  );

  if (state === "failed") return <>{fallback ?? <p role="alert" className="text-sm text-muted-foreground">The page-turning preview could not load. Please reload the page.</p>}</>;

  return (
    <div data-book-materials={design.binding} className={cn("flipbook", className)} role="region" aria-roledescription="book" aria-label={label} onKeyDown={onKeyDown}>
      <div className="flipbook-reader-layout" data-list-view={listOn}>
        <div hidden={listOn} className="flipbook-reader-stage relative overflow-x-clip" data-book-view={state !== "ready" ? "loading" : position <= 0 ? "front" : position >= total - 1 ? "back" : orientation === "landscape" ? "spread" : "single"} data-book-orientation={orientation} onDoubleClick={seated ? undefined : openZoom} onTouchEnd={seated ? undefined : onBookTouchEnd}
          onPointerDown={seated ? (e) => {
            if (!e.isPrimary || e.button !== 0 || state !== "ready") return;
            const rect = bedRef.current?.querySelector(".flipbook-paper-depth")?.getBoundingClientRect();
            if (!rect || e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) return;
            seatedPress.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          } : undefined}
          onPointerCancel={seated ? () => { seatedPress.current = null; } : undefined}
          onPointerUp={seated ? (e) => {
            const start = seatedPress.current;
            seatedPress.current = null;
            if (!start || start.id !== e.pointerId) return;
            const dx = e.clientX - start.x;
            const dy = e.clientY - start.y;
            if (Math.abs(dx) > 24 && Math.abs(dx) > 1.35 * Math.abs(dy)) { step(dx < 0); return; }
            if (Math.hypot(dx, dy) > 10) return;
            const rect = bedRef.current?.querySelector(".flipbook-paper-depth")?.getBoundingClientRect();
            if (rect) step(position <= 0 || (position < total - 1 && e.clientX >= rect.left + rect.width / 2));
          } : undefined}>
          <div ref={bedRef} className="flipbook-paper-bed relative transition-transform duration-500 motion-reduce:transition-none" style={{ transform: seated ? undefined : `translateX(${shift})` }}>
            <div className="flipbook-paper-depth" aria-hidden="true" />
            <div className="flipbook-paper-fold" aria-hidden="true" />
            <div ref={hostRef} onPointerDownCapture={(event) => {
              if (state !== "ready" || event.button !== 0 || !event.isPrimary) return;
              stopTour();
              manualTurnUntil.current = 0;
              pointerOnBook.current = event.pointerId;
              if (soundRef.current) audio.current?.enable();
            }} className="h-[calc(100vw-2rem)] max-h-[560px] w-full sm:h-auto sm:aspect-[var(--spread-aspect)]" style={{ "--spread-aspect": String(2 * aspect) } as React.CSSProperties} aria-hidden={state !== "ready"} />
          </div>
          {state === "loading" && <p role="status" className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">Opening the book…</p>}
        </div>
        {listOn && (
          <ol ref={pageListRef} aria-label="Pages in this book" className="flipbook-reader-list grid gap-1 rounded-md border border-border bg-card p-4 pl-10 text-sm">
            {sheets.map((sheet, i) => (
              <li key={i}><button type="button" className="min-h-11 text-left text-primary underline underline-offset-4" aria-current={i === position ? "page" : undefined} onClick={() => goTo(i)}>{describeSheet(design, sheet)}</button></li>
            ))}
          </ol>
        )}
        {!listOn && (
          <>
            <Button type="button" variant="outline" size="icon" className="flipbook-reader-turn flipbook-reader-prev size-11 rounded-full" aria-label="Previous page" disabled={state !== "ready"} aria-disabled={position <= 0} onClick={prev}><ChevronLeft aria-hidden="true" /></Button>
            {!controlsContainer && readingPosition}
            <Button type="button" variant="outline" size="icon" className="flipbook-reader-turn flipbook-reader-next size-11 rounded-full" aria-label="Next page" disabled={state !== "ready"} aria-disabled={position >= total - 1} onClick={next}><ChevronRight aria-hidden="true" /></Button>
          </>
        )}
        {!controlsContainer && readingTools}
      </div>
      {controlsContainer && createPortal(<>{!listOn && readingPosition}{readingTools}</>, controlsContainer)}
      {autoplay && state === "ready" && !prefersReducedMotion() && <p className="mt-2 text-center text-sm text-muted-foreground" role="status">{tourOn ? "Tour playing. Touch the book, press an arrow key or Pause tour to take over." : "Tour paused. Use the arrows, drag a page corner, or press Play tour."}</p>}

      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="max-h-[92vh] max-w-[96vw] overflow-hidden p-4 sm:max-w-5xl" onCloseAutoFocus={(event) => {
          const opener = zoomOpenerRef.current;
          const target = opener?.isConnected ? opener : toolsSummaryRef.current;
          if (!target?.isConnected) return;
          event.preventDefault();
          target.focus();
          zoomOpenerRef.current = null;
        }}>
          <DialogHeader>
            <DialogTitle>{labelText}</DialogTitle>
            <DialogDescription>Drag to move. Double-tap, pinch or use the buttons to zoom.</DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="icon" className="size-11 rounded-full" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}><ZoomOut /></Button>
            <span className="min-w-[5ch] text-center text-sm tabular-nums">{Math.round(zoom * 100)}%</span>
            <Button type="button" variant="outline" size="icon" className="size-11 rounded-full" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(3, z + 0.25))}><ZoomIn /></Button>
          </div>
          <div
            className="flex max-h-[68vh] cursor-grab overflow-auto rounded-md bg-muted"
            style={{ touchAction: "pan-x pan-y" }}
            onDoubleClick={() => setZoom((z) => (z >= 2 ? 1 : 2))}
            onTouchStart={(e) => { if (e.touches.length === 2) pinch.current = { d: dist(e.touches), s: zoom }; }}
            onTouchMove={(e) => { if (pinch.current && e.touches.length === 2) setZoom(Math.min(3, Math.max(0.5, pinch.current.s * dist(e.touches) / pinch.current.d))); }}
            onTouchEnd={(e) => { if (e.touches.length < 2) pinch.current = null; }}
            onPointerDown={(e) => { if (e.pointerType !== "mouse") return; const el = e.currentTarget, start = { x: e.clientX, y: e.clientY, l: el.scrollLeft, t: el.scrollTop }; el.setPointerCapture(e.pointerId); const move = (ev: PointerEvent) => { el.scrollLeft = start.l - (ev.clientX - start.x); el.scrollTop = start.t - (ev.clientY - start.y); }; const up = () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); }; el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); }}
          >
            <div className="m-auto flex shrink-0" style={{ zoom }}>
              {inView.map((i) => <div key={i} className="shrink-0" style={{ width: 520, height: 520 }}><SheetView sheet={sheets[i]!} design={design} images={images} coverIllustration={coverIllustration} /></div>)}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
