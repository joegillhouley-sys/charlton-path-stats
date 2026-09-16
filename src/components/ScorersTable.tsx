import type { Scorer } from "@/lib/scorers.functions";

export function ScorersTable({ scorers }: { scorers: Scorer[] }) {
  if (scorers.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
        No scorers yet.
      </div>
    );
  }
  const max = Math.max(...scorers.map((s) => s.totalGoals), 1);
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center gap-4 border-b border-border px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-primary" /> This season
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-muted-foreground/40" /> All time
        </span>
      </div>
      <ul className="divide-y divide-border">
        {scorers.map((s, i) => {
          const totalPct = Math.max(6, Math.round((s.totalGoals / max) * 100));
          const seasonPct = Math.max(
            s.seasonGoals > 0 ? 6 : 0,
            Math.round((s.seasonGoals / max) * 100),
          );
          return (
            <li key={`${s.player}-${i}`} className="relative">
              {/* grey all-time bar */}
              <div
                className="absolute inset-y-0 left-0 bg-muted-foreground/15"
                style={{ width: `${totalPct}%` }}
                aria-hidden
              />
              {/* red current-season bar */}
              <div
                className="absolute inset-y-0 left-0 bg-primary/25"
                style={{ width: `${seasonPct}%` }}
                aria-hidden
              />
              <div className="relative flex items-center gap-3 px-4 py-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <span className="flex-1 truncate font-medium text-foreground">
                  {s.player}
                </span>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {s.totalGoals} all time
                </span>
                <span className="font-display text-2xl tabular-nums text-foreground">
                  {s.seasonGoals}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
