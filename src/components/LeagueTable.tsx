import { useState } from "react";
import { SlidingTabs } from "@/components/SlidingTabs";
import type { LeagueRow } from "@/lib/league-table.functions";

const OUR_TEAM = "CHARLTON PATHETIC";

export type SeasonTab = {
  id: string;
  label: string;
  rows: LeagueRow[];
};

export function LeagueTable({ seasons }: { seasons: SeasonTab[] }) {
  const [activeId, setActiveId] = useState(seasons[0]?.id ?? "");
  const [full, setFull] = useState(false);

  const active = seasons.find((s) => s.id === activeId) ?? seasons[0];
  const rows = active?.rows ?? [];

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {seasons.length > 1 && (
        <SlidingTabs tabs={seasons.map((s) => ({ id: s.id, label: s.label }))} active={active?.id ?? ""} onChange={setActiveId} />
      )}

      <div className="flex items-center justify-between border-b border-border bg-muted/40 px-3 py-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          {full ? `${active?.label} — Full` : active?.label}
        </span>
        <button
          type="button"
          onClick={() => setFull((v) => !v)}
          className="rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
        >
          {full ? "Show short form" : "Show full table"}
        </button>
      </div>

      {rows.length === 0 ? (
        <div className="p-6 text-center text-sm text-muted-foreground">
          Table not published yet.
        </div>
      ) : (
        <table className="w-full text-sm">
          <thead className="bg-muted/60">
            <tr className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              <th className="px-2 py-2 text-left">#</th>
              <th className="px-2 py-2 text-left">Team</th>
              <th className="px-1 py-2 text-right tabular-nums">P</th>
              {full && (
                <>
                  <th className="px-1 py-2 text-right tabular-nums">W</th>
                  <th className="px-1 py-2 text-right tabular-nums">D</th>
                  <th className="px-1 py-2 text-right tabular-nums">L</th>
                </>
              )}
              <th className="px-1 py-2 text-right tabular-nums">GD</th>
              <th className="px-2 py-2 text-right tabular-nums">Pts</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r, i) => {
              const isUs = r.team.toUpperCase().includes(OUR_TEAM);
              return (
                <tr
                  key={`${active?.id}-${r.position}-${r.team}`}
                  style={{ animationDelay: `${Math.min(i, 14) * 35}ms` }}
                  className={`row-in ${isUs ? "bg-primary/10 font-semibold text-foreground" : "text-foreground"}`}
                >
                  <td className="px-2 py-2 text-left tabular-nums">{r.position}</td>
                  <td className="px-2 py-2 text-left truncate max-w-[140px]">{r.team}</td>
                  <td className="px-1 py-2 text-right tabular-nums">{r.played}</td>
                  {full && (
                    <>
                      <td className="px-1 py-2 text-right tabular-nums">{r.won}</td>
                      <td className="px-1 py-2 text-right tabular-nums">{r.drawn}</td>
                      <td className="px-1 py-2 text-right tabular-nums">{r.lost}</td>
                    </>
                  )}
                  <td className="px-1 py-2 text-right tabular-nums">
                    {r.gd > 0 ? `+${r.gd}` : r.gd}
                  </td>
                  <td className="px-2 py-2 text-right font-display text-base tabular-nums">
                    {r.points}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
