import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const LEAGUE_URL = "https://footballmundial.com/info/leagues/11903";
const TEAM_NAME = "CHARLTON PATHETIC";

export type Fixture = {
  id: number;
  match_date: string | null;
  kickoff_time: string | null;
  opponent: string;
  home_away: string | null;
  our_score: number | null;
  their_score: number | null;
  status: string;
};

function getPublicClient() {
  return createClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
  );
}

export const getFixtures = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = getPublicClient();
  const { data, error } = await supabase
    .from("fixtures")
    .select("id, match_date, kickoff_time, opponent, home_away, our_score, their_score, status")
    .order("match_date", { ascending: false, nullsFirst: false })
    .order("kickoff_time", { ascending: false, nullsFirst: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Fixture[];
});

type ParsedRow = {
  match_date: string | null;
  kickoff_time: string | null;
  home: string;
  away: string;
  home_score: number | null;
  away_score: number | null;
  status: "upcoming" | "completed";
};

function stripTags(s: string): string {
  return s.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

function parseFixtures(html: string): ParsedRow[] {
  const rows: ParsedRow[] = [];
  // Each collapsible panel: id="collapse_YYYY-MM-DD_(results|fixtures)_latest"
  const panelRe = /id=['"]collapse_(\d{4}-\d{2}-\d{2})_(results|fixtures)(?:_latest)?['"]([\s\S]*?)<\/table>/g;
  let pm: RegExpExecArray | null;
  while ((pm = panelRe.exec(html)) !== null) {
    const date = pm[1];
    const kind = pm[2];
    const block = pm[3];
    const trRe = /<tr[^>]*>([\s\S]*?)<\/tr>/g;
    let tm: RegExpExecArray | null;
    while ((tm = trRe.exec(block)) !== null) {
      const trHtml = tm[1];
      if (!/CHARLTON PATHETIC/i.test(trHtml)) continue;
      const tds = [...trHtml.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => stripTags(m[1]));
      if (tds.length < 4) continue;
      const time = tds[0];
      const home = tds[1];
      const middle = tds[2];
      const away = tds[3];
      const scoreMatch = middle.match(/(\d+)\s*-\s*(\d+)/);
      rows.push({
        match_date: date,
        kickoff_time: time || null,
        home,
        away,
        home_score: scoreMatch ? parseInt(scoreMatch[1], 10) : null,
        away_score: scoreMatch ? parseInt(scoreMatch[2], 10) : null,
        status: kind === "results" ? "completed" : "upcoming",
      });
    }
  }
  return rows;
}

export async function refreshFixturesInternal() {
  const res = await fetch(LEAGUE_URL, {
    headers: { "User-Agent": "Mozilla/5.0 CharltonPatheticBot" },
  });
  if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
  const html = await res.text();
  const parsed = parseFixtures(html);

  const upserts = parsed.map((r) => {
    const isHome = r.home.toUpperCase().includes(TEAM_NAME);
    const opponent = isHome ? r.away : r.home;
    const ourScore = isHome ? r.home_score : r.away_score;
    const theirScore = isHome ? r.away_score : r.home_score;
    const external_key = `${r.match_date}_${r.kickoff_time}_${r.home}_vs_${r.away}`;
    return {
      external_key,
      match_date: r.match_date,
      kickoff_time: r.kickoff_time,
      opponent,
      home_away: isHome ? "H" : "A",
      our_score: ourScore,
      their_score: theirScore,
      status: r.status,
      raw_text: `${r.home} vs ${r.away}`,
      updated_at: new Date().toISOString(),
    };
  });

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  if (upserts.length === 0) return { count: 0 };
  // Dedupe by external_key (the league page lists each date in both "latest" and "all" panels)
  const seen = new Set<string>();
  const deduped = upserts.filter((u) => {
    if (seen.has(u.external_key)) return false;
    seen.add(u.external_key);
    return true;
  });
  const { error } = await supabaseAdmin
    .from("fixtures")
    .upsert(deduped, { onConflict: "external_key" });
  if (error) throw new Error(error.message);

  // Prune stale upcoming fixtures (e.g. kickoff time changed on the league site,
  // which produces a new external_key and would otherwise leave the old row behind).
  const currentKeys = deduped
    .filter((u) => u.status === "upcoming")
    .map((u) => u.external_key);
  if (currentKeys.length > 0) {
    await supabaseAdmin
      .from("fixtures")
      .delete()
      .eq("status", "upcoming")
      .not("external_key", "in", `(${currentKeys.map((k) => `"${k}"`).join(",")})`);
  }

  return { count: deduped.length };
}

export const refreshFixtures = createServerFn({ method: "POST" }).handler(async () => {
  return await refreshFixturesInternal();
});
