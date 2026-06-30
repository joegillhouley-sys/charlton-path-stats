import type { Scorer } from "@/lib/scorers.functions";

export function ScorersTable({ scorers }: { scorers: Scorer[] }) {
  if (scorers.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
        No scorers yet.
      </div>
    );
  }
  const max = Math.max(...scorers.map((s) => s.goals), 1);
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <ul className="divide-y divide-border">
        {scorers.map((s, i) => {
          const pct = Math.max(6, Math.round((s.goals / max) * 100));
          return (
            <li key={`${s.player}-${i}`} className="relative">
              <div
                className="absolute inset-y-0 left-0 bg-primary/8"
                style={{ width: `${pct}%` }}
                aria-hidden
              />
              <div className="relative flex items-center gap-3 px-4 py-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <span className="flex-1 truncate font-medium text-foreground">
                  {s.player}
                </span>
                <span className="font-display text-2xl tabular-nums text-foreground">
                  {s.goals}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
