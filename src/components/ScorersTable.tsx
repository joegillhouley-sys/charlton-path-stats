import { useState } from "react";
import { SlidingTabs } from "@/components/SlidingTabs";
import type { Scorer } from "@/lib/scorers.functions";
import { rankScorers } from "@/lib/scorer-ranking";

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
  const ranked = rankScorers(scorers, isSeason);
  const value = (s: Scorer) => (isSeason ? s.seasonGoals : s.totalGoals);
  const max = Math.max(...ranked.map(value), 1);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <SlidingTabs tabs={TABS} active={activeId} onChange={setActiveId} />
      {ranked.length === 0 && (
        <p className="p-6 text-center text-sm text-muted-foreground">No scorers yet.</p>
      )}
      <ul className="divide-y divide-border">
        {ranked.map((s, i) => {
          const v = value(s);
          const pct = Math.max(v > 0 ? 6 : 0, Math.round((v / max) * 100));
          return (
            <li key={`${activeId}-${s.player}-${i}`} style={{ animationDelay: `${Math.min(i, 14) * 40}ms` }} className="row-in relative">
              <div
                className="bar-grow absolute inset-y-0 left-0 bg-primary/25"
                style={{ width: `${pct}%`, animationDelay: `${Math.min(i, 14) * 40}ms` }}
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
