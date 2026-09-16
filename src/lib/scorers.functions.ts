import { createServerFn } from "@tanstack/react-start";

export type Scorer = {
  player: string;
  /** Goals in the current (26/27 winter) season */
  seasonGoals: number;
  /** All-time goals across all seasons */
  totalGoals: number;
};

export const getTopScorers = createServerFn({ method: "GET" }).handler(async (): Promise<Scorer[]> => {
  const spreadsheetId = process.env.SHEETS_SPREADSHEET_ID;
  const lovableKey = process.env.LOVABLE_API_KEY;
  const sheetsKey = process.env.GOOGLE_SHEETS_API_KEY;

  if (!spreadsheetId || !lovableKey || !sheetsKey) {
    return [];
  }

  // Sheet layout:
  //   A: player name (26 summer season)  B: summer goals
  //   C: player name (26/27 winter season) D: winter goals
  // Row 1 is a header ("26 summer season" / "26/27 winter season").
  const range = "A1:D1000";
  const url = `https://connector-gateway.lovable.dev/google_sheets/v4/spreadsheets/${spreadsheetId}/values/${range}`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": sheetsKey,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    console.error("Sheets fetch failed", res.status, body);
    return [];
  }

  const data = (await res.json()) as { values?: string[][] };
  const rows = data.values ?? [];

  const parseGoals = (raw: unknown): number | null => {
    const n = Number.parseInt(String(raw ?? "").trim().replace(/[^\d-]/g, ""), 10);
    return Number.isFinite(n) ? n : null;
  };

  // Summer totals keyed by lowercase player name
  const summer = new Map<string, { player: string; goals: number }>();
  // Winter goals keyed by lowercase player name (may use col C name or col A name)
  const winter = new Map<string, { player: string; goals: number }>();

  for (const r of rows) {
    const aName = String(r?.[0] ?? "").trim();
    const bGoals = parseGoals(r?.[1]);
    const cName = String(r?.[2] ?? "").trim();
    const dGoals = parseGoals(r?.[3]);

    if (aName && bGoals !== null) {
      summer.set(aName.toLowerCase(), { player: aName, goals: bGoals });
    }
    // Winter goals may sit next to the player's name in col A (col C empty)
    // or against a name repeated in col C.
    if (dGoals !== null) {
      const key = (cName || aName).toLowerCase();
      const display = cName || aName;
      if (display) {
        winter.set(key, { player: display, goals: dGoals });
      }
    }
  }

  const allKeys = new Set([...summer.keys(), ...winter.keys()]);
  const parsed: Scorer[] = [...allKeys]
    .map((key) => {
      const player = winter.get(key)?.player ?? summer.get(key)?.player ?? key;
      const s = summer.get(key)?.goals ?? 0;
      const w = winter.get(key)?.goals ?? 0;
      return { player, seasonGoals: w, totalGoals: s + w };
    })
    .filter((s) => s.player.length > 0)
    // Rank by current-season goals, all-time as tiebreak
    .sort((a, b) => b.seasonGoals - a.seasonGoals || b.totalGoals - a.totalGoals);

  return parsed;
});
