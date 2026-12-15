import { ClientOnly } from "@tanstack/react-router";
import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Crest } from "@/components/Crest";
import { createBadgeMotion, stepBadge } from "@/lib/badge-motion";

const BadgeScene = lazy(() => import("@/components/BadgeScene"));

function StaticCrest() {
  return <div className="flex h-full items-center justify-center"><Crest size={320} className="max-h-full max-w-full object-contain" /></div>;
}

class BadgeBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <StaticCrest /> : this.props.children; }
}

const CELL = 3; // particle size in CSS px
const BRUSH = 25; // swipe radius
const HOLD = 1000; // ms after release before particles return
const RETURN = 900;
const MOTES = 2; // extra loose specks per scattered cell
const MAX_DUST = 9000;
const FLOOR = 0.92; // platform height as a fraction of the tank

type Dust = { x: number; y: number; dx: number; dy: number; vx: number; vy: number; color: string; mote: boolean; delay: number; swirl: number; due?: number };

/** Lets a swipe anywhere in the header scatter only the parts of the badge it crosses. */
function attachDisintegration(badge: HTMLElement) {
  const header = badge.closest("header");
  if (!header || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const overlay = document.createElement("canvas");
  const sampler = document.createElement("canvas");
  const ctx = overlay.getContext("2d");
  const sample = sampler.getContext("2d", { willReadFrequently: true });
  if (!ctx || !sample) return;

  overlay.setAttribute("aria-hidden", "true");
  overlay.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2";
  const previous = { position: header.style.position, touch: header.style.touchAction, select: header.style.userSelect };
  Object.assign(header.style, { position: "relative", touchAction: "none", userSelect: "none" });
  header.appendChild(overlay);

  // Gravity follows how the phone is tilted, so the dust sloshes about inside the tank.
  let gx = 0;
  let gy = 1;
  const onTilt = (e: DeviceOrientationEvent) => {
    if (e.gamma == null) return;
    const g = (Math.max(-60, Math.min(60, e.gamma)) * Math.PI) / 180;
    gx = Math.sin(g);
    gy = Math.max(0.25, Math.cos(g));
  };
  let tilting = false;
  const startTilt = () => {
    if (tilting) return;
    tilting = true;
    window.addEventListener("deviceorientation", onTilt);
  };
  const ask = (window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> } | undefined)?.requestPermission;
  let asked = false;
  if (typeof window.DeviceOrientationEvent !== "undefined" && typeof ask !== "function") startTilt();

  const dust = new Map<string, Dust>();
  let last: { id: number; x: number; y: number } | null = null;
  let frame = 0;
  let time = 0;

  const draw = (now: number) => {
    const source = badge.querySelector("canvas");
    const dt = Math.min((now - time) / 1000, 0.05);
    time = now;
    const h = header.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(h.width * dpr);
    const height = Math.round(h.height * dpr);
    if (overlay.width !== width || overlay.height !== height) Object.assign(overlay, { width, height });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, h.width, h.height);

    for (const [key, p] of dust) if (p.due && now >= p.due + RETURN) dust.delete(key);
    if (!source || !dust.size) {
      dust.clear();
      if (source) source.style.opacity = "1";
      frame = 0;
      return;
    }

    // Redraw the still-rotating badge here, then cut out the scattered cells.
    const r = source.getBoundingClientRect();
    const left = r.left - h.left;
    const top = r.top - h.top;
    const wall = r.width * 0.07; // glass sides
    const ceil = r.height * 0.06; // top rim
    source.style.opacity = "0";
    ctx.drawImage(source, left, top, r.width, r.height);
    for (const p of dust.values()) if (!p.mote) ctx.clearRect(left + p.x, top + p.y, CELL, CELL);

    for (const p of dust.values()) {
      const q = p.due ? Math.max(0, Math.min(1, (now - p.due) / RETURN)) : 0;
      if (q === 0) {
        p.dx += p.vx * dt;
        p.dy += p.vy * dt;
        p.vx *= Math.exp(-2.5 * dt);
        p.vy = p.vy * Math.exp(-1.6 * dt) + 45 * gy * dt; // slow sink towards the platform
        p.vx += Math.sin(now / 350 + p.y * 0.06) * 40 * dt + gx * 160 * dt; // drifting eddies, plus tilt
        // The dust is trapped: it bounces softly off the glass and settles on the platform.
        const minDx = wall - p.x, maxDx = r.width - wall - CELL - p.x;
        const minDy = ceil - p.y, maxDy = r.height * FLOOR - CELL - p.y;
        if (p.dx < minDx) { p.dx = minDx; p.vx = Math.abs(p.vx) * 0.5; }
        else if (p.dx > maxDx) { p.dx = maxDx; p.vx = -Math.abs(p.vx) * 0.5; }
        if (p.dy < minDy) { p.dy = minDy; p.vy = Math.abs(p.vy) * 0.5; }
        else if (p.dy > maxDy) { p.dy = maxDy; p.vy = -Math.abs(p.vy) * 0.15; p.vx *= 0.92; }
      }
      // Vortex home: each speck spirals in on its own delay, accelerating as it lands.
      const e = q * q * q;
      const angle = p.swirl * q;
      const reach = 1 - e;
      let x = left + p.x + (p.dx * Math.cos(angle) - p.dy * Math.sin(angle)) * reach;
      let y = top + p.y + (p.dx * Math.sin(angle) + p.dy * Math.cos(angle)) * reach;
      const size = p.mote ? 1.6 : CELL;
      ctx.globalAlpha = p.mote ? 0.8 * (1 - e) : 0.6 + 0.4 * q;
      ctx.fillStyle = p.color;
      x = Math.min(Math.max(x, left + wall), left + r.width - wall - CELL);
      y = Math.min(Math.max(y, top + ceil), top + r.height * FLOOR - CELL);
      ctx.fillRect(x, y, size, size);
    }
    ctx.globalAlpha = 1;
    frame = requestAnimationFrame(draw);
  };

  const scatter = (x0: number, y0: number, x1: number, y1: number) => {
    const source = badge.querySelector("canvas");
    if (!source) return;
    const r = source.getBoundingClientRect();
    const ax = x0 - r.left, ay = y0 - r.top;
    const vx = x1 - x0, vy = y1 - y0;
    const length = Math.hypot(vx, vy);
    if (!length) return;
    const minX = Math.max(0, Math.floor((Math.min(ax, ax + vx) - BRUSH) / CELL));
    const maxX = Math.min(Math.ceil(r.width / CELL), Math.ceil((Math.max(ax, ax + vx) + BRUSH) / CELL));
    const minY = Math.max(0, Math.floor((Math.min(ay, ay + vy) - BRUSH) / CELL));
    const maxY = Math.min(Math.ceil(r.height / CELL), Math.ceil((Math.max(ay, ay + vy) + BRUSH) / CELL));
    if (minX >= maxX || minY >= maxY) return; // missed the badge

    // Read the colours currently on screen, one pixel per particle.
    sampler.width = Math.ceil(r.width / CELL);
    sampler.height = Math.ceil(r.height / CELL);
    sample.drawImage(source, 0, 0, r.width / CELL, r.height / CELL);
    const pixels = sample.getImageData(0, 0, sampler.width, sampler.height).data;

    for (let gy = minY; gy < maxY; gy++) {
      for (let gx = minX; gx < maxX; gx++) {
        const i = (gy * sampler.width + gx) * 4;
        const key = `${gx},${gy}`;
        if (pixels[i + 3]! < 40 || dust.has(key)) continue;
        const px = (gx + 0.5) * CELL - ax, py = (gy + 0.5) * CELL - ay;
        const t = Math.max(0, Math.min(1, (px * vx + py * vy) / (length * length)));
        if (Math.hypot(px - vx * t, py - vy * t) > BRUSH) continue;
        for (let n = 0; n <= MOTES && dust.size < MAX_DUST; n++) {
          const mote = n > 0;
          const speed = (50 + Math.random() * 110) * (mote ? 1.6 : 1);
          const spread = mote ? 160 : 70;
          dust.set(mote ? `${key}:${n}:${Math.random()}` : key, {
            x: gx * CELL, y: gy * CELL, dx: 0, dy: 0,
            vx: (vx / length) * speed + (Math.random() - 0.5) * spread,
            vy: (vy / length) * speed + (Math.random() - 0.5) * spread,
            color: `rgb(${pixels[i]},${pixels[i + 1]},${pixels[i + 2]})`,
            mote, delay: Math.random() * 450, swirl: 2 + Math.random() * 2,
          });
        }
      }
    }
    if (dust.size && !frame) {
      time = performance.now();
      frame = requestAnimationFrame(draw);
    }
  };

  const down = (e: PointerEvent) => {
    if (last || (e.pointerType === "mouse" && e.button !== 0)) return;
    header.setPointerCapture(e.pointerId);
    last = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  const move = (e: PointerEvent) => {
    if (last?.id !== e.pointerId) return;
    scatter(last.x, last.y, e.clientX, e.clientY);
    last = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  const up = (e: PointerEvent) => {
    if (last?.id !== e.pointerId) return;
    last = null;
    if (typeof ask === "function" && !asked) {
      asked = true; // iPhones need a one-off permission prompt, which must come from a tap
      ask.call(window.DeviceOrientationEvent).then((r) => { if (r === "granted") startTilt(); }).catch(() => {});
    }
    const due = performance.now() + HOLD;
    for (const p of dust.values()) p.due ??= due + p.delay;
  };
  header.addEventListener("pointerdown", down);
  header.addEventListener("pointermove", move);
  header.addEventListener("pointerup", up);
  header.addEventListener("pointercancel", up);
  header.addEventListener("lostpointercapture", up);

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("deviceorientation", onTilt);
    header.removeEventListener("pointerdown", down);
    header.removeEventListener("pointermove", move);
    header.removeEventListener("pointerup", up);
    header.removeEventListener("pointercancel", up);
    header.removeEventListener("lostpointercapture", up);
    overlay.remove();
    Object.assign(header.style, { position: previous.position, touchAction: previous.touch, userSelect: previous.select });
    const source = badge.querySelector("canvas");
    if (source) source.style.opacity = "1";
  };
}

export function InteractiveCrest() {
  const container = useRef<HTMLDivElement>(null);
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

  useEffect(() => (container.current ? attachDisintegration(container.current) : undefined), []);

  return (
    <div
      ref={container}
      className="crest-display relative mx-auto aspect-square w-full max-w-[380px] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
      role="img"
      aria-label="3D Charlton Pathetic crest. Swipe to scatter it, or use the arrow keys to rotate."
      tabIndex={0}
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
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {/* barely-there glass cylinder: faint rims, sides and sheen */}
        <div className="absolute inset-x-[6%] top-[10%] bottom-[8%] bg-gradient-to-r from-white/[0.07] via-transparent to-white/[0.07]" />
        <div className="absolute inset-x-[6%] top-[2%] h-[16%] rounded-[50%] border border-white/15" />
        <div className="absolute inset-x-[6%] bottom-[0%] h-[16%] rounded-[50%] border border-white/15" />
        <div className="absolute bottom-[8%] left-[6%] top-[10%] w-px bg-gradient-to-b from-white/15 via-white/10 to-white/15" />
        <div className="absolute bottom-[8%] right-[6%] top-[10%] w-px bg-gradient-to-b from-white/15 via-white/10 to-white/15" />
        {/* faint light from above and a soft platform glow */}
        <div className="absolute inset-x-[22%] top-[6%] bottom-[14%] bg-gradient-to-b from-white/10 to-transparent [clip-path:polygon(30%_0,70%_0,100%_100%,0_100%)]" />
        <div className="absolute inset-x-[12%] bottom-[2%] h-[12%] rounded-[50%] border border-white/20 bg-white/[0.06] shadow-[0_0_18px_rgba(255,255,255,0.15)]" />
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