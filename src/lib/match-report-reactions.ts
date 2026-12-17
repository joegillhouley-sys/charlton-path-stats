import { z } from "zod";
import { latestMatchReport } from "./match-report";

export const reactionEmojis = ["👏", "😂", "🔥", "❤️", "⚽", "🍻", "👎", "🤡"] as const;
export const reactionLabels = {
  "👏": "Applause", "😂": "Laugh", "🔥": "Fire", "❤️": "Love", "⚽": "Football", "🍻": "Cheers",
  "👎": "Thumbs down", "🤡": "Clown",
} as const;

const reportId = z.string().max(100).refine((id) => id === latestMatchReport?.id, "Unknown report");
export const readReactionsSchema = z.object({
  reportId,
  visitorToken: z.uuid().optional(),
}).strict();
export const setReactionSchema = z.object({
  reportId,
  visitorToken: z.uuid(),
  emoji: z.enum(reactionEmojis),
  active: z.boolean(),
}).strict();

export const reactionsResultSchema = z.array(z.object({
  emoji: z.enum(reactionEmojis),
  total: z.coerce.number().int().nonnegative(),
  selected: z.boolean(),
}));
export type Reaction = z.infer<typeof reactionsResultSchema>[number];
export type ReactionsResponse = { reactions: Reaction[]; available: boolean };

export function emptyReactions(): Reaction[] {
  return reactionEmojis.map((emoji) => ({ emoji, total: 0, selected: false }));
}