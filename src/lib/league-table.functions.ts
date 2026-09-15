import { createServerFn } from "@tanstack/react-start";

// Archived page for the completed season (March 26), so the final standings
// stay frozen instead of following the new current season.
const LEAGUE_URL = "https://footballmundial.com/info/leagues/11903/seasons/40191";

export type LeagueRow = {
  position: number;
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gd: number;
  points: number;
};

function stripTags(s: string): string {
  return s.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

function cleanTeamName(s: string): string {
  // Remove common form/movement arrows (e.g. " --> ", " → ", " ↑ ", " ↓ ")
  return s
    .replace(/\s*--?>\s*$/g, "")
    .replace(/\s*[\u2190-\u2193\u2197-\u2199\u27A1\u2B06\u2B07]\s*$/g, "")
    .replace(/\s*[\u2190-\u2193\u2197-\u2199\u27A1\u2B06\u2B07]\s*/g, " ")
    .trim();
}


function parseLeagueTable(html: string): LeagueRow[] {
  // Find the League Table heading and the table that follows it
  const idx = html.search(/League Table/i);
  if (idx === -1) return [];
  const after = html.slice(idx);
  const tableMatch = after.match(/<tbody>([\s\S]*?)<\/tbody>/);
  if (!tableMatch) return [];
  const body = tableMatch[1];
  const rows: LeagueRow[] = [];
  const trRe = /<tr[^>]*>([\s\S]*?)<\/tr>/g;
  let m: RegExpExecArray | null;
  while ((m = trRe.exec(body)) !== null) {
    const tds = [...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((x) => stripTags(x[1]));
    if (tds.length < 8) continue;
    const position = parseInt(tds[0], 10);
    const team = cleanTeamName(tds[1]);
    const played = parseInt(tds[2], 10);
    const won = parseInt(tds[3], 10);
    const drawn = parseInt(tds[4], 10);
    const lost = parseInt(tds[5], 10);
    const gd = parseInt(tds[6], 10);
    const points = parseInt(tds[7], 10);
    if (!team || Number.isNaN(position)) continue;
    rows.push({ position, team, played, won, drawn, lost, gd, points });
  }
  return rows;
}

export const getLeagueTable = createServerFn({ method: "GET" }).handler(async () => {
  const res = await fetch(LEAGUE_URL, {
    headers: { "User-Agent": "Mozilla/5.0 CharltonPatheticBot" },
  });
  if (!res.ok) return [] as LeagueRow[];
  const html = await res.text();
  return parseLeagueTable(html);
});
