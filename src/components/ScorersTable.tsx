import { useState } from "react";
import type { Scorer } from "@/lib/scorers.functions";

type Tab = { id: string; label: string };

const TABS: Tab[] = [
  { id: "season", label: "26/27 Winter Season" },
  { id: "alltime", label: "All Time" },
];

export function ScorersTable({ scorers }: { scorers: Scorer[] }) {
  const [activeId, setActiveId] = useState(TABS[0].id);

  if (scorers.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
        No scorers yet.
      </div>
    );
  }

  const isSeason = activeId === "season";
  const ranked = [...scorers].sort((a, b) =>
    isSeason
      ? b.seasonGoals - a.seasonGoals || b.totalGoals - a.totalGoals
      : b.totalGoals - a.totalGoals || b.seasonGoals - a.seasonGoals,
  );
  const value = (s: Scorer) => (isSeason ? s.seasonGoals : s.totalGoals);
  const max = Math.max(...ranked.map(value), 1);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex border-b border-border" role="tablist">
        {TABS.map((t) => {
          const isActive = t.id === activeId;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveId(t.id)}
              className={`flex-1 px-3 py-2.5 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/40 text-muted-foreground hover:bg-muted"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>
      <ul className="divide-y divide-border">
        {ranked.map((s, i) => {
          const v = value(s);
          const pct = Math.max(v > 0 ? 6 : 0, Math.round((v / max) * 100));
          return (
            <li key={`${s.player}-${i}`} className="relative">
              <div
                className="absolute inset-y-0 left-0 bg-primary/25"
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
                <span className="text-xs tabular-nums text-muted-foreground">
                  {isSeason ? `${s.totalGoals} all time` : `${s.seasonGoals} this season`}
                </span>
                <span className="font-display text-2xl tabular-nums text-foreground">
                  {v}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
