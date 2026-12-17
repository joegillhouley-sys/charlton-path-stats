export type ScheduleSeason = "current" | "previous";

export type SchedulePlayedMatch = {
  date: string;
  time: string | null;
  home: string;
  away: string;
  homeScore: number;
  awayScore: number;
};

export type ScheduleUpcomingMatch = {
  date: string;
  time: string | null;
  home: string;
  away: string;
};

export type TeamResult = {
  date: string;
  opponent: string;
  scored: number;
  conceded: number;
  outcome: "W" | "D" | "L";
};

export type TeamFixture = {
  date: string;
  time: string | null;
  opponent: string;
};

export type TeamSchedule = {
  lastFive: TeamResult[];
  nextFive: TeamFixture[];
};

function sameTeam(left: string, right: string): boolean {
  return left.trim().toUpperCase() === right.trim().toUpperCase();
}

function matchSortKey(match: { date: string; time: string | null }): string {
  return match.date + (match.time ?? "");
}

/** Select one team's five latest results and five earliest remaining fixtures. */
export function selectTeamSchedule(
  played: readonly SchedulePlayedMatch[],
  upcoming: readonly ScheduleUpcomingMatch[],
  team: string,
  today: string,
): TeamSchedule {
  const lastFive = played
    .filter((match) => sameTeam(match.home, team) || sameTeam(match.away, team))
    .slice()
    .sort((a, b) => matchSortKey(b).localeCompare(matchSortKey(a)))
    .slice(0, 5)
    .map((match) => {
      const isHome = sameTeam(match.home, team);
      const scored = isHome ? match.homeScore : match.awayScore;
      const conceded = isHome ? match.awayScore : match.homeScore;
      return {
        date: match.date,
        opponent: isHome ? match.away : match.home,
        scored,
        conceded,
        outcome: scored > conceded ? "W" : scored === conceded ? "D" : "L",
      };
    });

  const nextFive = upcoming
    .filter(
      (match) =>
        match.date >= today && (sameTeam(match.home, team) || sameTeam(match.away, team)),
    )
    .slice()
    .sort((a, b) => matchSortKey(a).localeCompare(matchSortKey(b)))
    .slice(0, 5)
    .map((match) => ({
      date: match.date,
      time: match.time,
      opponent: sameTeam(match.home, team) ? match.away : match.home,
    }));

  return { lastFive, nextFive };
}
