import { ClientOnly } from "@tanstack/react-router";
import { Component, lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Crest } from "@/components/Crest";
import { createBadgeMotion, dragBadge, finishBadgeDrag, startBadgeDrag, stepBadge } from "@/lib/badge-motion";

const BadgeScene = lazy(() => import("@/components/BadgeScene"));

function StaticCrest() {
  return <div className="flex h-full items-center justify-center"><Crest size={320} className="max-h-full max-w-full object-contain" /></div>;
}

class BadgeBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <StaticCrest /> : this.props.children; }
}

export function InteractiveCrest() {
  const container = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number; time: number } | null>(null);
  const motion = useRef(createBadgeMotion());
  const [surface, setSurface] = useState<string>();

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    setSurface(getComputedStyle(element).getPropertyValue("--badge-metal").trim());
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { motion.current.reducedMotion = media.matches; };
    update();
    media.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => { motion.current.visible = entry.isIntersecting; });
    observer.observe(element);
    return () => { media.removeEventListener("change", update); observer.disconnect(); };
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const debug = {
      get state() { return { ...motion.current }; },
      sim(seconds: number) {
        const now = performance.now() / 1000;
        for (let elapsed = 0; elapsed < seconds; elapsed += 1 / 60) {
          stepBadge(motion.current, 1 / 60, now + elapsed);
        }
      },
    };
    const target = window as typeof window & { __badge?: typeof debug };
    target.__badge = debug;
    return () => { delete target.__badge; };
  }, []);

  const finishDrag = (cancelled = false) => {
    if (!pointer.current) return;
    pointer.current = null;
    finishBadgeDrag(motion.current, performance.now() / 1000, cancelled);
  };

  return (
    <div
      ref={container}
      className="crest-display relative mx-auto aspect-square w-full max-w-[380px] touch-none select-none cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
      role="img"
      aria-label="Interactive 3D Charlton Pathetic crest. Drag to rotate, or use the arrow keys."
      tabIndex={0}
      onPointerDown={(event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        const now = performance.now() / 1000;
        pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: now };
        startBadgeDrag(motion.current, now);
      }}
      onPointerMove={(event) => {
        const previous = pointer.current;
        if (!previous || previous.id !== event.pointerId) return;
        const now = performance.now() / 1000;
        dragBadge(motion.current, event.clientX - previous.x, event.clientY - previous.y,
          event.currentTarget.clientWidth, now - previous.time, now);
        previous.x = event.clientX;
        previous.y = event.clientY;
        previous.time = now;
      }}
      onPointerUp={() => finishDrag()}
      onPointerCancel={() => finishDrag(true)}
      onLostPointerCapture={() => finishDrag(true)}
      onKeyDown={(event) => {
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
        event.preventDefault();
        if (event.key === "ArrowLeft") motion.current.yaw -= 0.15;
        if (event.key === "ArrowRight") motion.current.yaw += 0.15;
        if (event.key === "ArrowUp") motion.current.pitch = Math.max(-0.85, motion.current.pitch - 0.15);
        if (event.key === "ArrowDown") motion.current.pitch = Math.min(0.85, motion.current.pitch + 0.15);
        motion.current.burstStart = null;
        motion.current.resumeAt = performance.now() / 1000 + 1.8;
        motion.current.nextBurst = performance.now() / 1000 + 5;
      }}
    >
      <div className="badge-speed-effect" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className="badge-spark" style={{ "--angle": `${i * 30}deg`, "--delay": `${(i % 3) * 0.25}s` } as CSSProperties} />
        ))}
      </div>
      <ClientOnly fallback={<StaticCrest />}>
        <BadgeBoundary>
          <Suspense fallback={<StaticCrest />}>
            {surface ? <BadgeScene motion={motion} surface={surface} /> : <StaticCrest />}
          </Suspense>
        </BadgeBoundary>
      </ClientOnly>
    </div>
  );
}