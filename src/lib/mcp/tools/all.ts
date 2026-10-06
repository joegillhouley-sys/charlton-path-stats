import { defineTool } from "@lovable.dev/mcp-js";
import { getFixtures } from "@/lib/fixtures.functions";
import { getTopScorers } from "@/lib/scorers.functions";
import { getLeagueTable, getCurrentLeagueTable } from "@/lib/league-table.functions";
import { getNextMatch } from "@/lib/next-match.functions";

const ro = { readOnlyHint: true, idempotentHint: true, openWorldHint: true } as const;
const text = (v: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(v, null, 2) }] });

export const fixturesTool = defineTool({
  name: "get_fixtures",
  title: "Fixtures & results",
  description: "List Charlton Pathetic's upcoming fixtures and past results with scores.",
  annotations: ro,
  handler: async () => text(await getFixtures()),
});

export const scorersTool = defineTool({
  name: "get_top_scorers",
  title: "Top scorers",
  description: "Get the team's goalscorers with this season's goals and all-time goals, ranked.",
  annotations: ro,
  handler: async () => text(await getTopScorers()),
});

export const leagueTool = defineTool({
  name: "get_league_tables",
  title: "League standings",
  description: "Get the current 26/27 Winter League table and the final 26 Summer League table.",
  annotations: ro,
  handler: async () =>
    text({ winter_26_27: await getCurrentLeagueTable(), summer_26_final: await getLeagueTable() }),
});

export const nextMatchTool = defineTool({
  name: "get_next_match",
  title: "Next match analysis",
  description: "Get the next opponent, their last 5 games form and our head-to-head record against them.",
  annotations: ro,
  handler: async () => text(await getNextMatch()),
});
