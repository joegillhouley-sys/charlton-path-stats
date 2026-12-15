import { useState } from "react";
import { SlidingTabs } from "@/components/SlidingTabs";
import type { Fixture } from "@/lib/fixtures.functions";
import { formatMatchDate } from "@/lib/match-date";

function formatDate(d: string | null): string {
  if (!d) return "TBC";
  return formatMatchDate(d);
}

function resultBadge(f: Fixture): { label: string; tone: string } | null {
  if (f.status !== "completed" || f.our_score == null || f.their_score == null) return null;
  if (f.our_score > f.their_score) return { label: "W", tone: "bg-emerald-600 text-white" };
  if (f.our_score < f.their_score) return { label: "L", tone: "bg-destructive text-destructive-foreground" };
  return { label: "D", tone: "bg-muted text-foreground" };
}

function Row({ f, index }: { f: Fixture; index: number }) {
  const badge = resultBadge(f);
  return (
    <li className="row-in flex items-center gap-3 px-4 py-3" style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}>
      <div className="w-16 shrink-0">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {formatDate(f.match_date)}
        </div>
        <div className="text-xs text-muted-foreground">{f.kickoff_time ?? ""}</div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="truncate font-medium text-foreground">
          {f.opponent}
        </div>
      </div>
      {badge ? (
        <div className="flex items-center gap-2">
          <span className="font-display text-xl tabular-nums">
            {f.our_score}–{f.their_score}
          </span>
          <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${badge.tone}`}>
            {badge.label}
          </span>
        </div>
      ) : (
        <span className="rounded-md border border-border px-2 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {f.kickoff_time ?? "TBC"}
        </span>
      )}
    </li>
  );
}

export function FixturesList({ fixtures }: { fixtures: Fixture[] }) {
  const [tab, setTab] = useState<"upcoming" | "results">("upcoming");
  const upcoming = fixtures
    .filter((f) => f.status === "upcoming")
    .sort((a, b) => (a.match_date ?? "").localeCompare(b.match_date ?? ""));
  const results = fixtures.filter((f) => f.status === "completed");
  const visible = tab === "upcoming" ? upcoming : results;

  return (
    <div>
      <SlidingTabs
        variant="pill"
        tabs={[{ id: "upcoming", label: "upcoming" }, { id: "results", label: "results" }]}
        active={tab}
        onChange={(id) => setTab(id as "upcoming" | "results")}
      />
      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          {tab === "upcoming" ? "No upcoming fixtures." : "No results yet."}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <ul className="divide-y divide-border">
            {visible.map((f, i) => (
              <Row key={`${tab}-${f.id}`} f={f} index={i} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
