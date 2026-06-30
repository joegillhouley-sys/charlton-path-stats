import { createServerFn } from "@tanstack/react-start";

export type Scorer = { player: string; goals: number };

export const getTopScorers = createServerFn({ method: "GET" }).handler(async (): Promise<Scorer[]> => {
  const spreadsheetId = process.env.SHEETS_SPREADSHEET_ID;
  const lovableKey = process.env.LOVABLE_API_KEY;
  const sheetsKey = process.env.GOOGLE_SHEETS_API_KEY;

  if (!spreadsheetId || !lovableKey || !sheetsKey) {
    return [];
  }

  // Read first sheet, columns A:B starting row 2 (skipping header)
  const range = "A2:B1000";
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
  const scorers: Scorer[] = rows
    .filter((r) => r[0]?.trim())
    .map((r) => ({
      player: String(r[0]).trim(),
      goals: Number.parseInt(String(r[1] ?? "0").replace(/[^\d-]/g, ""), 10) || 0,
    }))
    .sort((a, b) => b.goals - a.goals);

  return scorers;
});
