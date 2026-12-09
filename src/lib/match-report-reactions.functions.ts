import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  emptyReactions, readReactionsSchema, reactionsResultSchema, setReactionSchema,
  type ReactionsResponse,
} from "./match-report-reactions";

function publicClient(url: string | undefined, key: string | undefined) {
  if (!url || !key) throw new Error("Reactions unavailable");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
        headers.delete("Authorization");
      }
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
}

export const getReportReactions = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => readReactionsSchema.parse(input))
  .handler(async ({ data }): Promise<ReactionsResponse> => {
    setResponseHeader("Cache-Control", "no-store");
    try {
      const client = publicClient(process.env['SUPABASE_URL'], process.env['SUPABASE_PUBLISHABLE_KEY']);
      const { data: rows, error } = await client.rpc("get_match_report_reactions", {
        _report_id: data.reportId,
        ...(data.visitorToken ? { _visitor_token: data.visitorToken } : {}),
      });
      if (error) throw new Error("Reactions unavailable");
      return { reactions: reactionsResultSchema.parse(rows), available: true };
    } catch {
      return { reactions: emptyReactions(), available: false };
    }
  });

export const setReportReaction = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => setReactionSchema.parse(input))
  .handler(async ({ data }): Promise<ReactionsResponse> => {
    setResponseHeader("Cache-Control", "no-store");
    const client = publicClient(process.env['SUPABASE_URL'], process.env['SUPABASE_PUBLISHABLE_KEY']);
    const { data: rows, error } = await client.rpc("set_match_report_reaction", {
      _report_id: data.reportId,
      _visitor_token: data.visitorToken,
      _emoji: data.emoji,
      _active: data.active,
    });
    if (error) throw new Error("Couldn't save your reaction. Please try again.");
    return { reactions: reactionsResultSchema.parse(rows), available: true };
  });