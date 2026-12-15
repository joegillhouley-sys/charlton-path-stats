const COLOURS = ["#c8281e", "#ffffff", "#ff8a80", "#1f1f1f", "#f2d6d3"];

/** Short celebratory burst from a point on screen, plus a tiny buzz on phones that support it. */
export function burstConfetti(x: number, y: number) {
  if (typeof document === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if ("vibrate" in navigator) navigator.vibrate(25);

  const canvas = document.createElement("canvas");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) { canvas.remove(); return; }
  ctx.scale(dpr, dpr);

  const pieces = Array.from({ length: 80 }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
    const speed = 350 + Math.random() * 550;
    return {
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      w: 5 + Math.random() * 6, h: 8 + Math.random() * 8,
      rot: Math.random() * Math.PI, spin: (Math.random() - 0.5) * 14,
      colour: COLOURS[Math.floor(Math.random() * COLOURS.length)]!,
    };
  });

  const start = performance.now();
  let last = start;
  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    const age = (now - start) / 1600;
    last = now;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (age >= 1) { canvas.remove(); return; }
    ctx.globalAlpha = Math.min(1, (1 - age) * 2);
    for (const p of pieces) {
      p.vy += 1500 * dt;
      p.vx *= Math.exp(-1.2 * dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.colour;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
