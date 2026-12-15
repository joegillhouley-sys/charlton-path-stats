import { useEffect, useMemo, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Fixture } from "@/lib/fixtures.functions";
import { formatMatchDate } from "@/lib/match-date";

type Point = { label: string; points: number; result: "W" | "D" | "L" | "-"; text: string };
const TONE = { W: "#059669", D: "#9ca3af", L: "#dc2626", "-": "#9ca3af" } as const;

type DotProps = { cx?: number; cy?: number; payload?: Point };
function ResultDot({ cx, cy, payload }: DotProps) {
  if (cx == null || cy == null || !payload || payload.result === "-") return <g />;
  return <circle cx={cx} cy={cy} r={5} fill={TONE[payload.result]} stroke="var(--card)" strokeWidth={2} />;
}

export function SeasonChart({ fixtures }: { fixtures: Fixture[] }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const data = useMemo<Point[]>(() => {
    const played = fixtures
      .filter((f) => f.status === "completed" && f.our_score != null && f.their_score != null && f.match_date)
      .sort((a, b) => (a.match_date ?? "").localeCompare(b.match_date ?? ""));
    let total = 0;
    const rows: Point[] = played.map((f) => {
      const us = f.our_score!, them = f.their_score!;
      const result = us > them ? "W" : us < them ? "L" : "D";
      total += result === "W" ? 3 : result === "D" ? 1 : 0;
      return { label: formatMatchDate(f.match_date!).replace(/^\w+ /, ""), points: total, result, text: `${f.opponent} ${us}–${them}` };
    });
    return rows.length ? [{ label: "Start", points: 0, result: "-", text: "Season start" }, ...rows] : rows;
  }, [fixtures]);

  if (data.length < 3) return null;

  return (
    <div className="mb-3 overflow-hidden rounded-xl border border-border bg-card p-3">
      <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Points through the season</p>
      <div className="h-48 w-full" role="img" aria-label={`Points total after each match, now ${data[data.length - 1]!.points}`}>
        {mounted && (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -18 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
              <Tooltip
                cursor={{ stroke: "var(--border)" }}
                contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
                formatter={(value: number, _n, item) => [`${value} pts`, (item.payload as Point).text]}
                labelFormatter={() => ""}
              />
              <Line type="monotone" dataKey="points" stroke="var(--primary)" strokeWidth={3} dot={<ResultDot />} activeDot={{ r: 7 }} isAnimationActive animationDuration={1400} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
      <p className="mt-1 text-center text-[10px] text-muted-foreground">
        <span style={{ color: TONE.W }}>●</span> win · <span style={{ color: TONE.D }}>●</span> draw · <span style={{ color: TONE.L }}>●</span> loss
      </p>
    </div>
  );
}
