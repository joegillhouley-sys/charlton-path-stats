import { Suspense, useId, useMemo, useState } from "react";
import { MatchReportReactions } from "./MatchReportReactions";
import { ShareResult } from "./ShareResult";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMatchDate } from "@/lib/match-date";
import type { MatchReportData } from "@/lib/match-report";

/**
 * Turns the raw report text into clean paragraphs.
 * - If the text has blank lines between paragraphs, those are used.
 * - If the text is hard-wrapped (a line break at the end of every line, e.g. pasted
 *   from a PDF or Word doc), the lines are joined back together and a new paragraph
 *   starts only where one really ends: a short line that finishes a sentence,
 *   a very short line, or a label line like "Lineup: ...".
 */
function toParagraphs(body: string): string[] {
  const text = body
    .replace(/\\r\\n|\\n/g, "\n") // literal "\n" stored as text
    .replace(/\r\n?/g, "\n")
    .trim();

  if (!text) return [];

  // Text already has blank lines between paragraphs: use those.
  if (/\n\s*\n/.test(text)) {
    return text
      .split(/\n\s*\n+/)
      .map((chunk) => chunk.replace(/\s+/g, " ").trim())
      .filter(Boolean);
  }

  // Hard-wrapped text: rejoin lines into paragraphs.
  const lines = text
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const maxLen = Math.max(...lines.map((line) => line.length));

  const paragraphs: string[] = [];
  let current: string[] = [];
  const flush = () => {
    if (current.length) {
      paragraphs.push(current.join(" "));
      current = [];
    }
  };

  for (const line of lines) {
    const isLabel = /^[A-Z][A-Za-z ]{0,20}:\s/.test(line); // e.g. "Lineup: ..."
    if (isLabel) flush();
    current.push(line);

    const endsSentence = /[.!?…]["'”’)]*$/.test(line);
    const isShort = line.length < maxLen * 0.9;
    const isVeryShort = line.length < maxLen * 0.6;

    if ((endsSentence && isShort) || isVeryShort || isLabel) flush();
  }
  flush();

  return paragraphs;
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
      <div className="flex justify-end border-t border-border px-4 py-3">
        <ShareResult report={report} />
      </div>
      <Suspense fallback={<div className="h-32 animate-pulse border-t border-border bg-muted sm:h-24" />}>
        <MatchReportReactions reportId={report.id} />
      </Suspense>
    </div>
  );
}