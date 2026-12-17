import { describe, expect, it } from "vitest";
import { readReactionsSchema, setReactionSchema } from "./match-report-reactions";
import { latestMatchReport } from "./match-report";

const input = {
  reportId: latestMatchReport?.id,
  visitorToken: "5facda8e-ab26-4d76-a43c-4b44b5d0a3f3",
  emoji: "👏",
  active: true,
};

describe("public match report reaction validation", () => {
  it("accepts only the eight supported emoji choices", () => {
    for (const emoji of ["👏", "😂", "🔥", "❤️", "⚽", "🍻", "👎", "🤡"]) {
      expect(setReactionSchema.safeParse({ ...input, emoji }).success).toBe(true);
    }
    expect(setReactionSchema.safeParse({ ...input, emoji: "💩" }).success).toBe(false);
  });
  it("rejects writes to unknown reports", () => {
    expect(setReactionSchema.safeParse({ ...input, reportId: "unknown" }).success).toBe(false);
  });
  it("requires a valid visitor token for changes", () => {
    expect(setReactionSchema.safeParse({ ...input, visitorToken: "" }).success).toBe(false);
    expect(setReactionSchema.safeParse({ reportId: input.reportId, emoji: input.emoji, active: true }).success).toBe(false);
  });
  it("allows public totals without a visitor token", () => {
    expect(readReactionsSchema.safeParse({ reportId: input.reportId }).success).toBe(true);
  });
  it("requires a boolean choice so add/remove requests are explicit and retryable", () => {
    expect(setReactionSchema.parse({ ...input, active: false }).active).toBe(false);
    expect(setReactionSchema.safeParse({ ...input, active: "false" }).success).toBe(false);
  });
});