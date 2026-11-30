type FormResult = { outcome: "W" | "D" | "L"; season: "current" | "previous" };

/** Equal weights: current-season last-five points percentage and current league rank.
 * Missing signals are omitted; no home/away information is accepted. */
export function matchDifficulty(form: readonly FormResult[], position: number | null, teamCount: number): number | null {
  const signals: number[] = [];
  const recent = form.filter((game) => game.season === "current").slice(0, 5);
  if (recent.length) {
    const points = recent.reduce((sum, game) => sum + (game.outcome === "W" ? 3 : game.outcome === "D" ? 1 : 0), 0);
    signals.push(points / (recent.length * 3));
  }
  if (position !== null && teamCount > 1 && position >= 1 && position <= teamCount) {
    signals.push((teamCount - position) / (teamCount - 1));
  }
  if (!signals.length) return null;
  return Math.max(1, Math.min(5, Math.round(1 + 4 * signals.reduce((sum, value) => sum + value, 0) / signals.length)));
}