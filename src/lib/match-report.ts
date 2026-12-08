export interface MatchReportData {
  opponent: string;
  /** Match date in YYYY-MM-DD format. */
  date: string;
  ourScore: number;
  theirScore: number;
  /** The supplied write-up, preserved verbatim. */
  body: string;
}

// Add only a report supplied by the team; never substitute generated commentary.
export const latestMatchReport: MatchReportData | null = null;