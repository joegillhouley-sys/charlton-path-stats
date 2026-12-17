import { describe, expect, it } from "vitest";
import {
  selectTeamSchedule,
  type SchedulePlayedMatch,
  type ScheduleUpcomingMatch,
} from "./team-schedule";

function result(date: string, home = "EXAMPLE FC", away = "OPPONENT FC", homeScore = 2, awayScore = 1): SchedulePlayedMatch {
  return { date, time: "20:00", home, away, homeScore, awayScore };
}

function fixture(date: string, home = "EXAMPLE FC", away = "OPPONENT FC"): ScheduleUpcomingMatch {
  return { date, time: "20:00", home, away };
}

describe("team schedule", () => {
  it("uses only the five latest results, sorted newest first", () => {
    const played = ["2026-12-01", "2026-12-07", "2026-11-01", "2026-12-14", "2026-11-15", "2026-11-20", "2026-11-25"].map(result);
    const schedule = selectTeamSchedule(played, [], "Example FC", "2026-12-17");
    expect(schedule.lastFive.map((game) => game.date)).toEqual([
      "2026-12-14",
      "2026-12-07",
      "2026-12-01",
      "2026-11-25",
      "2026-11-20",
    ]);
  });

  it("uses only the next five fixtures from today, sorted earliest first", () => {
    const upcoming = ["2026-12-28", "2026-12-21", "2027-01-25", "2026-12-16", "2027-01-04", "2027-01-18", "2027-01-11"].map(fixture);
    const schedule = selectTeamSchedule([], upcoming, "Example FC", "2026-12-17");
    expect(schedule.nextFive.map((game) => game.date)).toEqual([
      "2026-12-21",
      "2026-12-28",
      "2027-01-04",
      "2027-01-11",
      "2027-01-18",
    ]);
  });

  it("reports results and opponents from the selected team's perspective", () => {
    const schedule = selectTeamSchedule(
      [result("2026-12-14"), result("2026-12-07", "OPPONENT FC", "EXAMPLE FC", 3, 3)],
      [fixture("2026-12-21", "OPPONENT FC", "EXAMPLE FC")],
      "Example FC",
      "2026-12-17",
    );
    expect(schedule.lastFive.map((game) => [game.opponent, game.scored, game.conceded, game.outcome])).toEqual([
      ["OPPONENT FC", 2, 1, "W"],
      ["OPPONENT FC", 3, 3, "D"],
    ]);
    expect(schedule.nextFive[0]?.opponent).toBe("OPPONENT FC");
  });

  it("matches complete team names rather than partial names", () => {
    const schedule = selectTeamSchedule(
      [result("2026-12-14", "EXAMPLE FC II", "OPPONENT FC")],
      [fixture("2026-12-21", "EXAMPLE FC II", "OPPONENT FC")],
      "Example FC",
      "2026-12-17",
    );
    expect(schedule).toEqual({ lastFive: [], nextFive: [] });
  });
});
