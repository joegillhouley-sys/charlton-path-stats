import type { LeagueRow } from "@/lib/league-table.functions";

const OUR_TEAM = "CHARLTON PATHETIC";

export function LeagueTable({ rows }: { rows: LeagueRow[] }) {
  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
        League table unavailable.
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead className="bg-muted/60">
          <tr className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            <th className="px-2 py-2 text-left">#</th>
            <th className="px-2 py-2 text-left">Team</th>
            <th className="px-1 py-2 text-right tabular-nums">P</th>
            <th className="px-1 py-2 text-right tabular-nums">W</th>
            <th className="px-1 py-2 text-right tabular-nums">D</th>
            <th className="px-1 py-2 text-right tabular-nums">L</th>
            <th className="px-1 py-2 text-right tabular-nums">GD</th>
            <th className="px-2 py-2 text-right tabular-nums">Pts</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((r) => {
            const isUs = r.team.toUpperCase().includes(OUR_TEAM);
            return (
              <tr
                key={`${r.position}-${r.team}`}
                className={isUs ? "bg-primary/10 font-semibold text-foreground" : "text-foreground"}
              >
                <td className="px-2 py-2 text-left tabular-nums">{r.position}</td>
                <td className="px-2 py-2 text-left truncate max-w-[140px]">{r.team}</td>
                <td className="px-1 py-2 text-right tabular-nums">{r.played}</td>
                <td className="px-1 py-2 text-right tabular-nums">{r.won}</td>
                <td className="px-1 py-2 text-right tabular-nums">{r.drawn}</td>
                <td className="px-1 py-2 text-right tabular-nums">{r.lost}</td>
                <td className="px-1 py-2 text-right tabular-nums">{r.gd > 0 ? `+${r.gd}` : r.gd}</td>
                <td className="px-2 py-2 text-right font-display text-base tabular-nums">{r.points}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
