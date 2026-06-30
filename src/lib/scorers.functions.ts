import { createServerFn } from "@tanstack/react-start";

export type Scorer = { player: string; goals: number };

export const getTopScorers = createServerFn({ method: "GET" }).handler(async (): Promise<Scorer[]> => {
  const spreadsheetId = process.env.SHEETS_SPREADSHEET_ID;
  const lovableKey = process.env.LOVABLE_API_KEY;
  const sheetsKey = process.env.GOOGLE_SHEETS_API_KEY;

  if (!spreadsheetId || !lovableKey || !sheetsKey) {
    return [];
  }

  // Read entire A:B of the first sheet
  const range = "A1:B1000";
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
  console.log("[scorers] raw rows:", JSON.stringify(rows));

  const parsed: Scorer[] = rows
    .map((r) => {
      const player = String(r?.[0] ?? "").trim();
      const goalsRaw = String(r?.[1] ?? "").trim();
      const goals = Number.parseInt(goalsRaw.replace(/[^\d-]/g, ""), 10);
      return { player, goals: Number.isFinite(goals) ? goals : NaN };
    })
    // drop empty rows and header rows (where goals isn't a real number)
    .filter((s) => s.player.length > 0 && Number.isFinite(s.goals))
    .sort((a, b) => b.goals - a.goals);

  return parsed;
});
