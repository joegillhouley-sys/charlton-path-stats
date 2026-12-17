import { Fragment, useState } from "react";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { ChevronDown, LoaderCircle } from "lucide-react";
import { SlidingTabs } from "@/components/SlidingTabs";
import { Button } from "@/components/ui/button";
import { formatMatchDate } from "@/lib/match-date";
import type { LeagueRow } from "@/lib/league-table.functions";
import { getTeamSchedule } from "@/lib/next-match.functions";
import type { ScheduleSeason } from "@/lib/team-schedule";

const OUR_TEAM = "CHARLTON PATHETIC";

export type SeasonTab = {
  id: string;
  label: string;
  source: ScheduleSeason;
  rows: LeagueRow[];
};

type SelectedTeam = {
  team: string;
  season: ScheduleSeason;
};

const teamScheduleQuery = (team: string, season: ScheduleSeason) =>
  queryOptions({
    queryKey: ["team-schedule", season, team],
    queryFn: () => getTeamSchedule({ data: { team, season } }),
    staleTime: 5 * 60_000,
  });

function ResultPip({ outcome }: { outcome: "W" | "D" | "L" }) {
  const cls =
    outcome === "W"
      ? "bg-success text-success-foreground"
      : outcome === "D"
        ? "bg-muted-foreground/30 text-foreground"
        : "bg-destructive text-destructive-foreground";
  return (
    <span
      className={`inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${cls}`}
      aria-label={outcome === "W" ? "Win" : outcome === "D" ? "Draw" : "Loss"}
    >
      {outcome}
    </span>
  );
}

export function LeagueTable({ seasons }: { seasons: SeasonTab[] }) {
  const [activeId, setActiveId] = useState(seasons[0]?.id ?? "");
  const [full, setFull] = useState(false);
  const [selected, setSelected] = useState<SelectedTeam | null>(null);

  const active = seasons.find((s) => s.id === activeId) ?? seasons[0];
  const rows = active?.rows ?? [];
  const schedule = useQuery({
    ...teamScheduleQuery(selected?.team ?? "", selected?.season ?? "current"),
    enabled: selected !== null,
  });

  const changeSeason = (id: string) => {
    setActiveId(id);
    setSelected(null);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {seasons.length > 1 && (
        <SlidingTabs
          tabs={seasons.map((s) => ({ id: s.id, label: s.label }))}
          active={active?.id ?? ""}
          onChange={changeSeason}
        />
      )}

      <div className="flex items-center justify-between gap-2 border-b border-border bg-muted/40 px-3 py-2">
        <div className="min-w-0">
          <span className="block truncate text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {full ? `${active?.label} — Full` : active?.label}
          </span>
          <span className="mt-0.5 block text-[10px] text-muted-foreground">
            Select a team to see their matches
          </span>
        </div>
        <button
          type="button"
          onClick={() => setFull((v) => !v)}
          className="shrink-0 rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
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
              const isOpen =
                selected?.team === r.team && selected.season === active?.source;
              const detailsId = `team-schedule-${active?.id ?? "season"}-${i}`;
              return (
                <Fragment key={`${active?.id}-${r.position}-${r.team}`}>
                  <tr
                    style={{ animationDelay: `${Math.min(i, 14) * 35}ms` }}
                    className={`row-in ${isUs ? "bg-primary/10 font-semibold text-foreground" : "text-foreground"}`}
                  >
                    <td className="px-2 py-2 text-left tabular-nums">{r.position}</td>
                    <td className="max-w-[140px] px-2 py-1 text-left sm:max-w-[220px]">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={detailsId}
                        onClick={() =>
                          setSelected(
                            isOpen || !active
                              ? null
                              : { team: r.team, season: active.source },
                          )
                        }
                        className="flex w-full items-center gap-1 rounded-sm text-left outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="min-w-0 truncate">{r.team}</span>
                        <ChevronDown
                          aria-hidden
                          className={`ml-auto size-3.5 shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`}
                        />
                      </button>
                    </td>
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
                  {isOpen && (
                    <tr id={detailsId} className="bg-muted/20">
                      <td colSpan={full ? 8 : 5} className="px-3 py-4 sm:px-4">
                        {schedule.isPending ? (
                          <div role="status" className="flex items-center justify-center gap-2 py-4 text-xs text-muted-foreground">
                            <LoaderCircle aria-hidden className="size-4 animate-spin" />
                            Loading {r.team}&apos;s matches…
                          </div>
                        ) : schedule.isError ? (
                          <div className="flex flex-col items-center gap-2 py-3 text-center text-xs text-muted-foreground">
                            <p>Couldn&apos;t load this team&apos;s matches.</p>
                            <Button type="button" variant="outline" size="sm" onClick={() => void schedule.refetch()}>
                              Try again
                            </Button>
                          </div>
                        ) : (
                          <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
                            <section aria-label={`${r.team} last five games`}>
                              <h3 className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                                Last 5 games
                              </h3>
                              {schedule.data.lastFive.length === 0 ? (
                                <p className="text-xs text-muted-foreground">No results in this season.</p>
                              ) : (
                                <ul className="space-y-2">
                                  {schedule.data.lastFive.map((game) => (
                                    <li key={`${game.date}-${game.opponent}`} className="flex items-center gap-2 text-xs font-normal">
                                      <ResultPip outcome={game.outcome} />
                                      <span className="min-w-0 flex-1 truncate font-medium">vs {game.opponent}</span>
                                      <span className="shrink-0 font-display text-sm tabular-nums">
                                        {game.scored}-{game.conceded}
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </section>
                            <section aria-label={`${r.team} next five matches`}>
                              <h3 className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                                Next 5 matches
                              </h3>
                              {schedule.data.nextFive.length === 0 ? (
                                <p className="text-xs text-muted-foreground">No upcoming fixtures in this season.</p>
                              ) : (
                                <ul className="space-y-2">
                                  {schedule.data.nextFive.map((game) => (
                                    <li key={`${game.date}-${game.time}-${game.opponent}`} className="text-xs font-normal">
                                      <p className="truncate font-medium">vs {game.opponent}</p>
                                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                                        {formatMatchDate(game.date)}{game.time ? ` · ${game.time}` : ""}
                                      </p>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </section>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
