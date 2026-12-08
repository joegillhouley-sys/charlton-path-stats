type GoalTally = { seasonGoals: number; totalGoals: number };

export function rankScorers<T extends GoalTally>(scorers: T[], isSeason: boolean): T[] {
  return scorers
    .filter((scorer) => !isSeason || scorer.seasonGoals > 0)
    .sort((a, b) =>
      isSeason
        ? b.seasonGoals - a.seasonGoals || b.totalGoals - a.totalGoals
        : b.totalGoals - a.totalGoals || b.seasonGoals - a.seasonGoals,
    );
}