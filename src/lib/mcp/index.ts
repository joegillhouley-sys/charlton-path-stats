import { defineMcp } from "@lovable.dev/mcp-js";
import { fixturesTool, scorersTool, leagueTool, nextMatchTool } from "./tools/all";

export default defineMcp({
  name: "charlton-path-s-boot",
  title: "Charlton Path's Boot",
  version: "0.1.0",
  instructions:
    "Public read-only info for the Charlton Pathetic 6-a-side football team: fixtures/results, top scorers, league tables and next-match analysis.",
  tools: [fixturesTool, scorersTool, leagueTool, nextMatchTool],
});
