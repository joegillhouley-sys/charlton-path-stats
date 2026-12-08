import { describe, expect, it } from "vitest";
import { rankScorers } from "./scorer-ranking";

const scorers = [
  { player: "Summer only", seasonGoals: 0, totalGoals: 12 },
  { player: "Winter scorer", seasonGoals: 1, totalGoals: 3 },
  { player: "Winter leader", seasonGoals: 2, totalGoals: 2 },
];

describe("scorer tabs", () => {
  it("excludes players with zero winter goals and ranks winter scorers by winter goals", () => {
    expect(rankScorers(scorers, true).map((scorer) => scorer.player)).toEqual([
      "Winter leader", "Winter scorer",
    ]);
    expect(rankScorers([scorers[0]].filter((scorer) => scorer !== undefined), true)).toEqual([]);
  });

  it("keeps players with no winter goals in the all-time ranking", () => {
    expect(rankScorers(scorers, false).map((scorer) => scorer.player)).toEqual([
      "Summer only", "Winter scorer", "Winter leader",
    ]);
    expect(scorers).toHaveLength(3);
  });
});