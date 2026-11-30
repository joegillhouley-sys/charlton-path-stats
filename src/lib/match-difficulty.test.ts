import { describe, expect, it } from "vitest";
import { matchDifficulty } from "./match-difficulty";

const games = (outcome: "W" | "D" | "L", count = 5) => Array.from({ length: count }, () => ({ outcome, season: "current" as const }));

describe("match difficulty", () => {
  it("rates five wins and first place 5/5", () => {
    expect(matchDifficulty(games("W"), 1, 12)).toBe(5);
  });
  it("rates five losses and last place 1/5", () => {
    expect(matchDifficulty(games("L"), 12, 12)).toBe(1);
  });
  it("weights current form and current rank equally", () => {
    expect(matchDifficulty(games("L"), 1, 12)).toBe(3);
    expect(matchDifficulty(games("W"), 12, 12)).toBe(3);
  });
  it("excludes previous-season results and uses only the latest five current games", () => {
    expect(matchDifficulty([...games("L"), ...games("W"), { outcome: "W", season: "previous" }], 12, 12)).toBe(1);
    expect(matchDifficulty([{ outcome: "W", season: "previous" }], null, 0)).toBeNull();
  });
  it("does not use home or away to change the rating", () => {
    const home = games("W").map(game => ({ ...game, homeAway: "H" }));
    const away = games("W").map(game => ({ ...game, homeAway: "A" }));
    expect(matchDifficulty(home, 1, 12)).toBe(5);
    expect(matchDifficulty(away, 1, 12)).toBe(5);
  });
  it("uses available evidence without inventing missing data", () => {
    expect(matchDifficulty([], 1, 12)).toBe(5);
    expect(matchDifficulty(games("L"), null, 0)).toBe(1);
    expect(matchDifficulty([], null, 0)).toBeNull();
  });
});