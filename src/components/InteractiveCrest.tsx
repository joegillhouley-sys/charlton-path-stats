import { ClientOnly } from "@tanstack/react-router";
import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Crest } from "@/components/Crest";
import type { BadgeMotion } from "@/components/BadgeScene";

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
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const motion = useRef<BadgeMotion>({ yaw: -0.12, pitch: 0.04, dragging: false, resumeAt: 0, reducedMotion: false, visible: true });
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

  const finishDrag = () => {
    pointer.current = null;
    motion.current.dragging = false;
    motion.current.resumeAt = performance.now() + 1800;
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
        pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        motion.current.dragging = true;
      }}
      onPointerMove={(event) => {
        const previous = pointer.current;
        if (!previous || previous.id !== event.pointerId) return;
        const sensitivity = Math.PI * 2 / event.currentTarget.clientWidth;
        motion.current.yaw += (event.clientX - previous.x) * sensitivity;
        motion.current.pitch = Math.max(-0.85, Math.min(0.85, motion.current.pitch + (event.clientY - previous.y) * sensitivity));
        previous.x = event.clientX;
        previous.y = event.clientY;
      }}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onLostPointerCapture={finishDrag}
      onKeyDown={(event) => {
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
        event.preventDefault();
        if (event.key === "ArrowLeft") motion.current.yaw -= 0.15;
        if (event.key === "ArrowRight") motion.current.yaw += 0.15;
        if (event.key === "ArrowUp") motion.current.pitch = Math.max(-0.85, motion.current.pitch - 0.15);
        if (event.key === "ArrowDown") motion.current.pitch = Math.min(0.85, motion.current.pitch + 0.15);
        motion.current.resumeAt = performance.now() + 1800;
      }}
    >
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