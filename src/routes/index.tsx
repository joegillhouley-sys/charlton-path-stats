import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { InteractiveCrest } from "@/components/InteractiveCrest";
import { TopScorerCallout } from "@/components/TopScorerCallout";
import { ScorersTable } from "@/components/ScorersTable";
import { FixturesList } from "@/components/FixturesList";
import { LeagueTable } from "@/components/LeagueTable";
import { SeasonChart } from "@/components/SeasonChart";
import { londonInstant } from "@/components/Countdown";
import { useNow } from "@/lib/use-motion";
import { NextMatch } from "@/components/NextMatch";
import { MatchReport } from "@/components/MatchReport";
import { latestMatchReport } from "@/lib/match-report";
import { reportReactionsQuery } from "@/lib/match-report-reactions.queries";
import { getNextMatch } from "@/lib/next-match.functions";
import { getFixtures } from "@/lib/fixtures.functions";
import { getTopScorers } from "@/lib/scorers.functions";
import { getLeagueTable, getCurrentLeagueTable } from "@/lib/league-table.functions";

const fixturesQuery = queryOptions({
  queryKey: ["fixtures"],
  queryFn: () => getFixtures(),
  staleTime: 5 * 60_000,
});

const scorersQuery = queryOptions({
  queryKey: ["scorers"],
  queryFn: () => getTopScorers(),
  staleTime: 5 * 60_000,
});

const leagueTableQuery = queryOptions({
  queryKey: ["league-table", "march-2026-final"],
  queryFn: () => getLeagueTable(),
  staleTime: 5 * 60_000,
});

const currentLeagueTableQuery = queryOptions({
  queryKey: ["league-table", "current"],
  queryFn: () => getCurrentLeagueTable(),
  staleTime: 5 * 60_000,
});

const nextMatchQuery = queryOptions({
  queryKey: ["next-match"],
  queryFn: () => getNextMatch(),
  staleTime: 5 * 60_000,
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Charlton Pathetic 6-a-side FC — Fixtures, Results & Top Scorers" },
      {
        name: "description",
        content:
          "Fixtures, results, league standings and top scorers for Charlton Pathetic — Sevenoaks Mon Premier League.",
      },
      { property: "og:title", content: "Charlton Pathetic FC" },
      {
        property: "og:description",
        content: "Fixtures, results and top scorers for Charlton Pathetic.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(fixturesQuery);
    context.queryClient.ensureQueryData(scorersQuery);
    context.queryClient.ensureQueryData(leagueTableQuery);
    context.queryClient.ensureQueryData(currentLeagueTableQuery);
    context.queryClient.ensureQueryData(nextMatchQuery);
    if (latestMatchReport) context.queryClient.ensureQueryData(reportReactionsQuery(latestMatchReport.id));
  },
  errorComponent: ({ error }) => (
    <div className="p-6 text-center text-destructive">{(error as Error).message}</div>
  ),
  notFoundComponent: () => <div className="p-6 text-center">Not found.</div>,
  component: HomePage,
});

function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-2xl px-4 pb-16 pt-6 sm:pt-10">
        <Suspense fallback={<Skeleton h={140} />}>
          <ScorerSection />
        </Suspense>

        <section className="mt-8">
          <SectionTitle eyebrow="" title="Top Scorers" />
          <Suspense fallback={<Skeleton h={200} />}>
            <ScorersSection />
          </Suspense>
        </section>

        <section className="mt-10">
          <SectionTitle eyebrow="Opposition Analysis" title="Next Match" />
          <Suspense fallback={<Skeleton h={320} />}>
            <NextMatchSection />
          </Suspense>
        </section>

        <section className="mt-10">
          <SectionTitle eyebrow="" title="Match Report" />
          <MatchReport report={latestMatchReport} />
        </section>

        <section className="mt-10">
          <SectionTitle eyebrow="SEVENOAKS MON PREMIER LEAGUE" title="League Standings" />
          <Suspense fallback={<Skeleton h={280} />}>
            <LeagueTableSection />
          </Suspense>
        </section>

        <section className="mt-10">
          <SectionTitle eyebrow="SEVENOAKS MON PREMIER LEAGUE" title="Season Results" />
          <Suspense fallback={<Skeleton h={240} />}>
            <FixturesSection />
          </Suspense>
        </section>
      </main>
      <footer className="border-t border-border bg-card/50 py-6 text-center text-xs text-muted-foreground">
        <p>Charlton Pathetic FC · Data from footballmundial.com</p>
      </footer>
    </div>
  );
}

function Header() {
  return (
    <header className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-2xl px-4 pb-7 pt-2 sm:pb-8">
        <Suspense fallback={null}>
          <MatchDayBanner />
        </Suspense>
        <InteractiveCrest />
        <div className="text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-80">
            EST. 2025
          </p>
          <h1 className="font-display text-2xl uppercase leading-none sm:text-3xl">
            Charlton Pathetic
          </h1>
          <p className="mt-1 text-xs uppercase tracking-wider opacity-80">
            6-a-side · Sevenoaks Mondays
          </p>
        </div>
      </div>
    </header>
  );
}

/** Pulsing pill that appears in the header on the day of a match. */
function MatchDayBanner() {
  const { data } = useSuspenseQuery(nextMatchQuery);
  const now = useNow(30_000);
  if (!data || now === null) return null;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(now);
  if (data.date !== today) return null;

  const m = data.time?.match(/(\d{1,2})[:.](\d{2})/);
  let status = data.time ? `KO ${data.time}` : "";
  if (m) {
    const diff = londonInstant(data.date, Number(m[1]), Number(m[2])) - now;
    if (diff < -3 * 3600000) return null;
    status = diff <= 0 ? "Kick-off!" : `Kick-off in ${Math.floor(diff / 3600000)}h ${Math.floor((diff % 3600000) / 60000)}m`;
  }
  return (
    <div className="pointer-events-none mb-2 flex justify-center pt-2">
      <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em]">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-75 motion-reduce:animate-none" />
          <span className="relative inline-flex size-2 rounded-full bg-white" />
        </span>
        Match day · vs {data.opponent}{status ? ` · ${status}` : ""}
      </span>
    </div>
  );
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-3">
      {eyebrow && (
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
          {eyebrow}
        </p>
      )}
      <h2 className="font-display text-2xl uppercase leading-tight text-foreground">

        {title}
      </h2>
    </div>
  );
}

function Skeleton({ h }: { h: number }) {
  return <div className="animate-pulse rounded-xl bg-muted" style={{ height: h }} />;
}

function ScorerSection() {
  const { data } = useSuspenseQuery(scorersQuery);
  return <TopScorerCallout scorer={data[0] ?? null} />;
}

function ScorersSection() {
  const { data } = useSuspenseQuery(scorersQuery);
  return <ScorersTable scorers={data} />;
}

function NextMatchSection() {
  const { data } = useSuspenseQuery(nextMatchQuery);
  return <NextMatch data={data} />;
}

function FixturesSection() {
  const { data } = useSuspenseQuery(fixturesQuery);
  return (
    <>
      <SeasonChart fixtures={data} />
      <FixturesList fixtures={data} />
    </>
  );
}

function LeagueTableSection() {
  const { data: summer } = useSuspenseQuery(leagueTableQuery);
  const { data: winter } = useSuspenseQuery(currentLeagueTableQuery);
  return (
    <LeagueTable
      seasons={[
        { id: "winter-26-27", label: "26/27 WINTER SEASON", source: "current", rows: winter },
        { id: "summer-26", label: "26 SUMMER SEASON", source: "previous", rows: summer },
      ]}
    />
  );
}
