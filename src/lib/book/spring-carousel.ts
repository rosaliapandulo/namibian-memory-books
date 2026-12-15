import { useCallback, useEffect, useRef } from "react";

/** True when OS reduced-motion or the site's Reduce motion preference is active. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof document !== "undefined" && document.documentElement.dataset["motion"] === "reduce") {
    return true;
  }
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

/** Apple's exponential deceleration projection (Designing Fluid Interfaces, WWDC 2018). */
export function project(initialVelocityPxPerSec: number, decelerationRate = 0.992): number {
  if (!Number.isFinite(initialVelocityPxPerSec) || decelerationRate >= 1 || decelerationRate <= 0) {
    return 0;
  }
  return ((initialVelocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

/** Progressive boundary resistance so edges feel physical instead of frozen. */
export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  if (dimension <= 0 || overshoot === 0) return 0;
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

export interface SpringCarouselOptions {
  itemCount: number;
  onStep: (offset: number) => void;
  wrap?: boolean;
  canPrev?: boolean;
  canNext?: boolean;
  /** Spring response time in seconds (default 0.36s). */
  response?: number;
}

interface PointerSample {
  x: number;
  t: number;
}

interface DragSession {
  pointerId: number;
  startX: number;
  startY: number;
  baseOffset: number;
  committed: boolean;
  ignored: boolean;
  samples: PointerSample[];
}

const DRAG_HYSTERESIS_PX = 10;
const VELOCITY_WINDOW_MS = 100;
const MAX_VELOCITY_PX_S = 3200;

export function useSpringCarousel(options: SpringCarouselOptions) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const optsRef = useRef(options);
  optsRef.current = options;

  const stateRef = useRef({
    offset: 0,
    velocity: 0,
    rafId: 0,
    lastTime: 0,
    dampingRatio: 1.0,
  });
  const dragRef = useRef<DragSession | null>(null);
  const wasDraggedRef = useRef(false);
  const dragResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearDragResetTimer = useCallback(() => {
    if (dragResetTimerRef.current !== null) {
      clearTimeout(dragResetTimerRef.current);
      dragResetTimerRef.current = null;
    }
  }, []);

  const applyOffset = useCallback((value: number) => {
    stateRef.current.offset = value;
    const stage = stageRef.current;
    if (stage) {
      stage.style.setProperty("--drag-offset", value === 0 ? "0" : value.toFixed(4));
    }
  }, []);

  const stopSpring = useCallback(() => {
    if (stateRef.current.rafId) {
      cancelAnimationFrame(stateRef.current.rafId);
      stateRef.current.rafId = 0;
    }
  }, []);

  const startSpring = useCallback(
    (dampingRatio: number) => {
      stopSpring();
      if (prefersReducedMotion() || typeof requestAnimationFrame === "undefined") {
        stateRef.current.velocity = 0;
        applyOffset(0);
        return;
      }
      stateRef.current.dampingRatio = dampingRatio;
      stateRef.current.lastTime = performance.now();

      const tick = (now: number) => {
        const s = stateRef.current;
        const dtMs = Math.min(Math.max(now - s.lastTime, 1), 32);
        s.lastTime = now;

        const response = Math.max(0.12, optsRef.current.response ?? 0.36);
        const omega = (2 * Math.PI) / response;
        const stiffness = omega * omega;
        const damping = 2 * s.dampingRatio * omega;

        // Sub-step at <= 8ms for numerical stability across 60Hz/120Hz displays.
        const steps = Math.max(1, Math.ceil(dtMs / 8));
        const subDt = dtMs / 1000 / steps;
        let x = s.offset;
        let v = s.velocity;

        for (let i = 0; i < steps; i++) {
          const accel = -stiffness * x - damping * v;
          v += accel * subDt;
          x += v * subDt;
        }

        if (Math.abs(x) < 0.001 && Math.abs(v) < 0.005) {
          s.velocity = 0;
          s.rafId = 0;
          applyOffset(0);
          return;
        }

        s.velocity = v;
        applyOffset(x);
        s.rafId = requestAnimationFrame(tick);
      };

      stateRef.current.rafId = requestAnimationFrame(tick);
    },
    [applyOffset, stopSpring],
  );

  const stepWidthPx = useCallback(() => {
    const width = stageRef.current?.clientWidth ?? 640;
    return Math.max(160, width * 0.36);
  }, []);

  const triggerStep = useCallback(
    (offset: number) => {
      if (optsRef.current.itemCount < 2 || offset === 0) return;
      optsRef.current.onStep(offset);
      if (prefersReducedMotion()) {
        stopSpring();
        stateRef.current.velocity = 0;
        applyOffset(0);
        return;
      }
      // Shift from live presentation offset and carry existing velocity (no brick wall).
      const next = Math.max(-1.6, Math.min(1.6, stateRef.current.offset + offset));
      applyOffset(next);
      startSpring(1.0);
    },
    [applyOffset, startSpring, stopSpring],
  );

  useEffect(() => {
    return () => {
      stopSpring();
      clearDragResetTimer();
    };
  }, [clearDragResetTimer, stopSpring]);

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      clearDragResetTimer();
      wasDraggedRef.current = false;
      if (event.button !== 0 && event.pointerType === "mouse") return;
      if (prefersReducedMotion() || optsRef.current.itemCount < 1) return;

      // Freeze mid-flight spring at its live presentation value on grab.
      stopSpring();
      stateRef.current.velocity = 0;

      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        baseOffset: stateRef.current.offset,
        committed: false,
        ignored: false,
        samples: [{ x: event.clientX, t: performance.now() }],
      };
    },
    [stopSpring],
  );

  const onPointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.ignored || event.pointerId !== drag.pointerId) return;

      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;

      if (!drag.committed) {
        if (Math.abs(dy) > DRAG_HYSTERESIS_PX && Math.abs(dy) > Math.abs(dx)) {
          drag.ignored = true;
          if (Math.abs(stateRef.current.offset) > 0.001) startSpring(1.0);
          return;
        }
        if (Math.abs(dx) <= DRAG_HYSTERESIS_PX || Math.abs(dx) <= Math.abs(dy)) {
          return;
        }
        drag.committed = true;
        wasDraggedRef.current = true;
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Synthetic pointer events in tests may not map to an active hardware pointer.
        }
        event.currentTarget.dataset["dragging"] = "true";
      }

      const now = performance.now();
      drag.samples.push({ x: event.clientX, t: now });
      while (drag.samples.length > 2 && now - drag.samples[0]!.t > VELOCITY_WINDOW_MS) {
        drag.samples.shift();
      }

      const stepPx = stepWidthPx();
      const raw = drag.baseOffset + dx / stepPx;
      const { itemCount, wrap = true, canPrev = true, canNext = true } = optsRef.current;

      let bounded = raw;
      if (itemCount < 2) {
        bounded = rubberband(raw * stepPx, stepPx, 0.55) / stepPx;
      } else if (!wrap && ((raw > 0 && !canPrev) || (raw < 0 && !canNext))) {
        bounded = rubberband(raw * stepPx, stepPx, 0.55) / stepPx;
      } else if (Math.abs(raw) > 1) {
        const sign = Math.sign(raw);
        const overshootPx = (Math.abs(raw) - 1) * stepPx;
        bounded = (sign * (stepPx + rubberband(overshootPx, stepPx, 0.55))) / stepPx;
      }

      applyOffset(bounded);
    },
    [applyOffset, startSpring, stepWidthPx],
  );

  const finishDrag = useCallback(
    (event: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      dragRef.current = null;
      delete event.currentTarget.dataset["dragging"];

      try {
        if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore synthetic capture cleanup errors.
      }

      if (!drag.committed || drag.ignored) {
        if (cancelled) {
          clearDragResetTimer();
          wasDraggedRef.current = false;
        }
        if (Math.abs(stateRef.current.offset) > 0.001) {
          startSpring(1.0);
        }
        return;
      }

      if (cancelled) {
        clearDragResetTimer();
        wasDraggedRef.current = false;
      } else if (wasDraggedRef.current) {
        clearDragResetTimer();
        dragResetTimerRef.current = setTimeout(() => {
          dragResetTimerRef.current = null;
          wasDraggedRef.current = false;
        }, 0);
      }

      const now = performance.now();
      const recent = drag.samples.filter((s) => now - s.t <= VELOCITY_WINDOW_MS);
      const first = recent[0] ?? drag.samples[0];
      const last = recent[recent.length - 1] ?? drag.samples[drag.samples.length - 1];
      let velocityPx = 0;
      if (first && last) {
        const dt = last.t - first.t;
        if (dt >= 8) {
          velocityPx = Math.max(
            -MAX_VELOCITY_PX_S,
            Math.min(MAX_VELOCITY_PX_S, ((last.x - first.x) / dt) * 1000),
          );
        }
      }

      const stepPx = stepWidthPx();
      const currentPx = stateRef.current.offset * stepPx;
      const projectedPx = currentPx + project(velocityPx, 0.992);
      const { itemCount, wrap = true, canPrev = true, canNext = true } = optsRef.current;

      const wantDir = projectedPx < 0 ? 1 : -1;
      const canStepDir =
        itemCount >= 2 && (wrap || (wantDir > 0 ? canNext : canPrev));

      if (!cancelled && canStepDir && Math.abs(projectedPx) > stepPx * 0.35) {
        optsRef.current.onStep(wantDir);
        applyOffset(stateRef.current.offset + wantDir);
        stateRef.current.velocity = velocityPx / stepPx;
        startSpring(0.85);
      } else {
        stateRef.current.velocity = velocityPx / stepPx;
        startSpring(Math.abs(velocityPx) > 150 ? 0.85 : 1.0);
      }
    },
    [applyOffset, clearDragResetTimer, startSpring, stepWidthPx],
  );

  const onPointerUp = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => finishDrag(event, false),
    [finishDrag],
  );

  const onPointerCancel = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => finishDrag(event, true),
    [finishDrag],
  );

  const onClickCapture = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (wasDraggedRef.current) {
        event.stopPropagation();
        event.preventDefault();
        clearDragResetTimer();
        wasDraggedRef.current = false;
      }
    },
    [clearDragResetTimer],
  );

  return {
    stageRef,
    triggerStep,
    stageProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onClickCapture,
    },
  };
}
