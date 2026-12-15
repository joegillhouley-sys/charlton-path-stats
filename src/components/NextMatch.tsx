import { useState } from "react";
import type { NextMatchData, FormGame } from "@/lib/next-match.functions";
import { formatMatchDate } from "@/lib/match-date";
import { Button } from "@/components/ui/button";
import { Countdown } from "@/components/Countdown";

function formatDate(date: string) {
  return formatMatchDate(date);
}

function OutcomePip({ outcome }: { outcome: FormGame["outcome"] }) {
  const cls =
    outcome === "W"
      ? "bg-success text-success-foreground"
      : outcome === "D"
        ? "bg-muted-foreground/30 text-foreground"
        : "bg-destructive text-destructive-foreground";
  return (
    <span
      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${cls}`}
    >
      {outcome}
    </span>
  );
}

type Tone = "win" | "draw" | "loss" | "neutral";

function Stat({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string | number;
  tone?: Tone;
}) {
  const tones: Record<Tone, string> = {
    win: "bg-success/15 border border-success/35",
    draw: "bg-muted-foreground/15 border border-muted-foreground/30",
    loss: "bg-destructive/15 border border-destructive/35",
    neutral: "bg-muted/60 border border-transparent",
  };
  const valueTones: Record<Tone, string> = {
    win: "text-success",
    draw: "text-foreground",
    loss: "text-destructive",
    neutral: "text-foreground",
  };
  const labelTones: Record<Tone, string> = {
    win: "text-success/80",
    draw: "text-muted-foreground",
    loss: "text-destructive/80",
    neutral: "text-muted-foreground",
  };
  return (
    <div className={`rounded-lg px-2 py-2 text-center ${tones[tone]}`}>
      <p className={`font-display text-xl leading-none ${valueTones[tone]}`}>{value}</p>
      <p
        className={`mt-1 text-[9px] font-bold uppercase tracking-wider ${labelTones[tone]}`}
      >
        {label}
      </p>
    </div>
  );
}

export function NextMatch({ data }: { data: NextMatchData }) {
  const [open, setOpen] = useState(false);

  if (!data) {
    return (
      <div className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
        No upcoming fixture listed yet.
      </div>
    );
  }

  const { opponentTotals: t, headToHeadRecord: h } = data;

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <Button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex h-auto w-full items-center justify-start gap-2 whitespace-normal rounded-none bg-primary px-4 py-3 text-left text-primary-foreground shadow-none"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-bold uppercase tracking-[0.3em] opacity-80">
            {formatDate(data.date)}
            {data.time ? ` · ${data.time}` : ""}
          </span>
          <span className="block font-display text-2xl uppercase leading-tight">
            {data.opponent}
          </span>
        </span>
        <span className="ml-2 shrink-0 text-center" aria-label={`Difficulty ${data.difficulty === null ? "unavailable" : `${data.difficulty} out of 5`}`}>
          <span className="block text-[9px] font-bold uppercase opacity-80">DIFFICULTY RATING{"\n"}</span>
          <span className="block font-display text-2xl leading-tight">{data.difficulty ?? "—"}<span className="text-sm opacity-80">/5</span></span>
        </span>
        <span
          className={`ml-2 shrink-0 text-4xl leading-none transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden
        >
          ▾
        </span>
      </Button>

      <Countdown date={data.date} time={data.time} />

      {open && (
        <div>
          <div className="border-b border-border p-4">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
          Their last {data.opponentForm.length} games
        </p>
        {data.opponentForm.length === 0 ? (
          <p className="text-sm text-muted-foreground">No recent results.</p>
        ) : (
          <>
            <div className="mb-3 flex gap-1.5">
              {data.opponentForm
                .slice()
                .reverse()
                .map((g, i) => (
                  <OutcomePip key={i} outcome={g.outcome} />
                ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Stat label="Wins" value={t.won} tone="win" />
              <Stat label="Drawn" value={t.drawn} tone="draw" />
              <Stat label="Lost" value={t.lost} tone="loss" />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Stat label="Goals scored" value={t.scored} />
              <Stat label="Goals conceded" value={t.conceded} />
            </div>
            <ul className="mt-3 space-y-1.5">
              {data.opponentForm.map((g, i) => (
                <li key={i} className="flex items-center gap-2 text-xs">
                  <OutcomePip outcome={g.outcome} />
                  <span className="truncate font-medium text-foreground">
                    vs {g.opponent}
                  </span>
                  <span className="ml-auto font-display text-sm text-foreground">
                    {g.scored}-{g.conceded}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="p-4">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
          OUR HEAD-TO-HEAD RECORD
        </p>
        {data.headToHead.length === 0 ? (
          <p className="text-sm text-muted-foreground">First ever meeting.</p>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2">
              <Stat label="We won" value={h.won} tone="win" />
              <Stat label="We drew" value={h.drawn} tone="draw" />
              <Stat label="We lost" value={h.lost} tone="loss" />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Stat label="We scored" value={h.scored} />
              <Stat label="We conceded" value={h.conceded} />
            </div>
            <ul className="mt-3 space-y-1.5">
              {data.headToHead.map((g, i) => (
                <li key={i} className="flex items-center gap-2 text-xs">
                  <OutcomePip outcome={g.outcome} />
                  <span className="ml-auto font-display text-sm text-foreground">
                    Charlton Pathetic {g.scored} - {g.conceded} {data.opponent}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
        </div>
      )}
    </div>
  );
}
