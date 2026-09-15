import { createServerFn } from "@tanstack/react-start";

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

// Final March 2026 standings, frozen so a new season or an upstream cache can
// never replace the completed season shown in this round-up.
const FINAL_STANDINGS: LeagueRow[] = [
  { position: 1, team: "MOUNT MEGGERS", played: 22, won: 19, drawn: 2, lost: 1, gd: 70, points: 59 },
  { position: 2, team: "SIX OFFENDERS", played: 22, won: 16, drawn: 2, lost: 4, gd: 57, points: 50 },
  { position: 3, team: "FOUR LIONS AFC", played: 22, won: 14, drawn: 4, lost: 4, gd: 27, points: 46 },
  { position: 4, team: "TROUTMEISTERS", played: 22, won: 12, drawn: 5, lost: 5, gd: 22, points: 41 },
  { position: 5, team: "SCOTCH EGG SIX", played: 21, won: 13, drawn: 2, lost: 6, gd: 18, points: 41 },
  { position: 6, team: "SHORT FUSILLI", played: 22, won: 11, drawn: 4, lost: 7, gd: 25, points: 37 },
  { position: 7, team: "SHOW ME YOUR KANTE", played: 22, won: 10, drawn: 2, lost: 10, gd: 19, points: 32 },
  { position: 8, team: "AFC OAKS", played: 23, won: 7, drawn: 2, lost: 14, gd: -35, points: 23 },
  { position: 9, team: "NO NAME FC", played: 22, won: 6, drawn: 3, lost: 13, gd: -31, points: 21 },
  { position: 10, team: "CHARLTON PATHETIC", played: 22, won: 5, drawn: 1, lost: 16, gd: -47, points: 16 },
  { position: 11, team: "NDIDI PARTY", played: 22, won: 3, drawn: 1, lost: 18, gd: -59, points: 10 },
  { position: 12, team: "ATHLETIC DILDAO", played: 5, won: 2, drawn: 2, lost: 1, gd: 0, points: 8 },
  { position: 13, team: "HOLLOW ROCKS", played: 22, won: 2, drawn: 1, lost: 19, gd: -62, points: 7 },
  { position: 14, team: "MORGAN SNIFFS WHITE FC", played: 3, won: 0, drawn: 1, lost: 2, gd: -4, points: 1 },
];

export const getLeagueTable = createServerFn({ method: "GET" }).handler(async () => {
  return FINAL_STANDINGS;
});
