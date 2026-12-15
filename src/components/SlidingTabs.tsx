import { useEffect, useLayoutEffect, useRef, useState } from "react";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

type Tab = { id: string; label: string };

/** Tab row whose highlight glides to the selected tab. */
export function SlidingTabs({
  tabs, active, onChange, variant = "bar",
}: { tabs: Tab[]; active: string; onChange: (id: string) => void; variant?: "bar" | "pill" }) {
  const root = useRef<HTMLDivElement>(null);
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});
  const [box, setBox] = useState<{ left: number; width: number } | null>(null);

  useIsoLayoutEffect(() => {
    const measure = () => {
      const el = buttons.current[active];
      if (!el) return;
      setBox((prev) => (prev && prev.left === el.offsetLeft && prev.width === el.offsetWidth ? prev : { left: el.offsetLeft, width: el.offsetWidth }));
    };
    measure();
    if (typeof ResizeObserver === "undefined" || !root.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [active, tabs.length]);

  const bar = variant === "bar";
  return (
    <div
      ref={root}
      role="tablist"
      className={bar ? "relative flex border-b border-border bg-muted/40" : "relative mb-3 inline-flex rounded-full bg-muted p-1"}
    >
      {box && (
        <span
          aria-hidden
          className={`absolute transition-[left,width] duration-300 ease-out motion-reduce:transition-none ${
            bar ? "inset-y-0 bg-primary" : "inset-y-1 rounded-full bg-primary shadow"
          }`}
          style={{ left: box.left, width: box.width }}
        />
      )}
      {tabs.map((t) => {
        const isActive = t.id === active;
        const tone = isActive
          ? box ? "text-primary-foreground" : "bg-primary text-primary-foreground"
          : bar ? "text-muted-foreground hover:bg-muted" : "text-muted-foreground hover:text-foreground";
        return (
          <button
            key={t.id}
            ref={(el) => { buttons.current[t.id] = el; }}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(t.id)}
            className={`relative transition-colors ${
              bar
                ? "flex-1 px-3 py-2.5 text-[11px] font-bold uppercase tracking-wider"
                : "rounded-full px-4 py-1.5 text-sm font-semibold uppercase tracking-wider"
            } ${tone}`}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
