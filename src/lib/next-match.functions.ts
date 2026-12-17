import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { parseLeagueTable, type LeagueRow } from "./league-table.functions";
import { matchDifficulty } from "./match-difficulty";
import { selectTeamSchedule, type TeamSchedule } from "./team-schedule";

const CURRENT_URL = "https://footballmundial.com/info/leagues/11903";
const PREVIOUS_URL = "https://footballmundial.com/info/leagues/11903/seasons/40191";
const TEAM = "CHARLTON PATHETIC";

export type PlayedMatch = {
  date: string;
  time: string | null;
  home: string;
  away: string;
  homeScore: number;
  awayScore: number;
  season: "current" | "previous";
};

export type FormGame = {
  date: string;
  opponent: string;
  scored: number;
  conceded: number;
  outcome: "W" | "D" | "L";
  homeAway: "H" | "A";
  season: "current" | "previous";
};

export type NextMatchData = {
  opponent: string;
  date: string;
  time: string | null;
  homeAway: "H" | "A";
  opponentForm: FormGame[];
  difficulty: number | null;
  opponentTotals: { played: number; won: number; drawn: number; lost: number; scored: number; conceded: number };
  headToHead: FormGame[];
  headToHeadRecord: { played: number; won: number; drawn: number; lost: number; scored: number; conceded: number };
} | null;

function stripTags(s: string): string {
  return s.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

function parsePanels(html: string, season: "current" | "previous") {
  const played: PlayedMatch[] = [];
  const upcoming: { date: string; time: string | null; home: string; away: string }[] = [];
  const seen = new Set<string>();
  const panelRe =
    /id=['"]collapse_(\d{4}-\d{2}-\d{2})_(results|fixtures)(?:_latest)?['"]([\s\S]*?)<\/table>/g;
  let pm: RegExpExecArray | null;
  while ((pm = panelRe.exec(html)) !== null) {
    const date = pm[1];
    const kind = pm[2];
    const trRe = /<tr[^>]*>([\s\S]*?)<\/tr>/g;
    let tm: RegExpExecArray | null;
    while ((tm = trRe.exec(pm[3])) !== null) {
      const tds = [...tm[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => stripTags(m[1]));
      if (tds.length < 4) continue;
      const time = tds[0] || null;
      const home = tds[1];
      const away = tds[3];
      if (!home || !away || /^home$/i.test(home)) continue;
      const key = `${date}_${time}_${home}_${away}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const score = tds[2].match(/(\d+)\s*-\s*(\d+)/);
      if (kind === "results" && score) {
        played.push({
          date,
          time,
          home,
          away,
          homeScore: parseInt(score[1], 10),
          awayScore: parseInt(score[2], 10),
          season,
        });
      } else if (kind === "fixtures") {
        upcoming.push({ date, time, home, away });
      }
    }
  }
  return { played, upcoming };
}

function toFormGame(m: PlayedMatch, team: string): FormGame {
  const isHome = m.home.toUpperCase() === team.toUpperCase();
  const scored = isHome ? m.homeScore : m.awayScore;
  const conceded = isHome ? m.awayScore : m.homeScore;
  return {
    date: m.date,
    opponent: isHome ? m.away : m.home,
    scored,
    conceded,
    outcome: scored > conceded ? "W" : scored === conceded ? "D" : "L",
    homeAway: isHome ? "H" : "A",
    season: m.season,
  };
}

function tally(games: FormGame[]) {
  return {
    played: games.length,
    won: games.filter((g) => g.outcome === "W").length,
    drawn: games.filter((g) => g.outcome === "D").length,
    lost: games.filter((g) => g.outcome === "L").length,
    scored: games.reduce((a, g) => a + g.scored, 0),
    conceded: games.reduce((a, g) => a + g.conceded, 0),
  };
}

async function load(url: string, season: "current" | "previous") {
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 CharltonPatheticBot" } });
  if (!res.ok) return { played: [], upcoming: [], leagueTable: [] as LeagueRow[] };
  const html = await res.text();
  return { ...parsePanels(html, season), leagueTable: season === "current" ? parseLeagueTable(html) : [] };
}

export const getTeamSchedule = createServerFn({ method: "GET" })
  .inputValidator((data) =>
    z
      .object({
        team: z.string().trim().min(1).max(100),
        season: z.enum(["current", "previous"]),
      })
      .parse(data),
  )
  .handler(async ({ data }): Promise<TeamSchedule> => {
    const url = data.season === "current" ? CURRENT_URL : PREVIOUS_URL;
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 CharltonPatheticBot" },
    });
    if (!res.ok) throw new Error("Team matches are temporarily unavailable.");
    const html = await res.text();
    const { played, upcoming } = parsePanels(html, data.season);
    const today = new Date().toISOString().slice(0, 10);
    return selectTeamSchedule(played, upcoming, data.team, today);
  });

export const getNextMatch = createServerFn({ method: "GET" }).handler(
  async (): Promise<NextMatchData> => {
    const [current, previous] = await Promise.all([
      load(CURRENT_URL, "current"),
      load(PREVIOUS_URL, "previous"),
    ]);

    const today = new Date().toISOString().slice(0, 10);
    const next = current.upcoming
      .filter(
        (f) =>
          f.date >= today &&
          (f.home.toUpperCase().includes(TEAM) || f.away.toUpperCase().includes(TEAM)),
      )
      .sort((a, b) => (a.date + (a.time ?? "")).localeCompare(b.date + (b.time ?? "")))[0];
    if (!next) return null;

    const weAreHome = next.home.toUpperCase().includes(TEAM);
    const opponent = weAreHome ? next.away : next.home;

    const allPlayed = [...current.played, ...previous.played].sort((a, b) =>
      (b.date + (b.time ?? "")).localeCompare(a.date + (a.time ?? "")),
    );

    const opponentGames = allPlayed
      .filter((m) => m.home === opponent || m.away === opponent)
      .map((m) => toFormGame(m, opponent));
    const opponentForm = opponentGames.slice(0, 5);
    const standing = current.leagueTable.find((row) => row.team.trim().toUpperCase() === opponent.trim().toUpperCase());
    const difficulty = matchDifficulty(opponentGames, standing?.position ?? null, current.leagueTable.length);

    const headToHead = allPlayed
      .filter(
        (m) =>
          (m.home === opponent && m.away.toUpperCase().includes(TEAM)) ||
          (m.away === opponent && m.home.toUpperCase().includes(TEAM)),
      )
      .map((m) => toFormGame(m, TEAM));

    return {
      opponent,
      date: next.date,
      time: next.time,
      homeAway: weAreHome ? "H" : "A",
      opponentForm,
      difficulty,
      opponentTotals: tally(opponentForm),
      headToHead,
      headToHeadRecord: tally(headToHead),
    };
  },
);
