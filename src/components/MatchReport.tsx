import { Suspense, useId, useMemo, useState } from "react";
import { MatchReportReactions } from "./MatchReportReactions";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMatchDate } from "@/lib/match-date";
import type { MatchReportData } from "@/lib/match-report";

/**
 * Turns the raw report text into clean paragraphs.
 * - Handles real line breaks and literal "\n" text
 * - Blank lines mark a new paragraph; if there are none, each line becomes its own paragraph
 * - Collapses stray spaces/line breaks inside a paragraph into single spaces
 */
function toParagraphs(body: string): string[] {
  const text = body
    .replace(/\\r\\n|\\n/g, "\n") // literal "\n" stored as text
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t\u00A0]+\n/g, "\n") // trailing spaces before a line break
    .trim();

  if (!text) return [];

  const hasBlankLines = /\n\s*\n/.test(text);
  const chunks = hasBlankLines ? text.split(/\n\s*\n+/) : text.split(/\n+/);

  return chunks
    .map((chunk) => chunk.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

export function MatchReport({ report }: { report: MatchReportData | null }) {
  const [open, setOpen] = useState(false);
  const contentId = useId();
  const paragraphs = useMemo(() => (report ? toParagraphs(report.body) : []), [report]);

  if (!report) {
    return (
      <p className="border-y border-border py-5 text-sm text-muted-foreground">
        No match report yet.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <Button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => setOpen((previous) => !previous)}
        className="flex h-auto w-full justify-start gap-3 whitespace-normal rounded-none px-4 py-3 text-left shadow-none"
      >
        <span className="min-w-0 flex-1">
          <time dateTime={report.date} className="block text-xs font-bold uppercase opacity-80">
            {formatMatchDate(report.date)}
          </time>
          <span className="block break-words font-display text-2xl uppercase leading-tight">
            {report.opponent}
          </span>
        </span>
        <span
          className="shrink-0 font-display text-2xl tabular-nums"
          aria-label={`Charlton Pathetic ${report.ourScore}, ${report.opponent} ${report.theirScore}`}
        >
          {report.ourScore}–{report.theirScore}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`!size-7 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
        />
      </Button>
      <div id={contentId} hidden={!open} className="border-t border-border px-4 py-5 sm:px-5">
        <div className="space-y-4 text-sm leading-7 text-card-foreground">
          {paragraphs.map((paragraph, index) => (
            <p key={index} className="break-words">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
      <Suspense fallback={<div className="h-32 animate-pulse border-t border-border bg-muted sm:h-24" />}>
        <MatchReportReactions reportId={report.id} />
      </Suspense>
    </div>
  );
}