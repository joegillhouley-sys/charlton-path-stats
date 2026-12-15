import type { Scorer } from "@/lib/scorers.functions";
import { useCountUp } from "@/lib/use-motion";

export function TopScorerCallout({ scorer }: { scorer: Scorer | null }) {
  const { ref, value } = useCountUp<HTMLDivElement>(scorer?.seasonGoals ?? 0);
  return (
    <div ref={ref} className="relative overflow-hidden rounded-2xl bg-primary text-primary-foreground p-6 shadow-lg">
      <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10" aria-hidden />
      <div className="absolute -bottom-12 -left-6 h-32 w-32 rounded-full bg-white/5" aria-hidden />
      <div className="relative">
        <p className="text-xs font-bold uppercase tracking-[0.25em] opacity-80">
          Top Scorer · 26/27 Winter Season
        </p>
        {scorer ? (
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-end justify-between gap-3 sm:block sm:items-stretch sm:justify-start">
              <h2 className="font-display text-3xl uppercase leading-none sm:text-4xl">
                {scorer.player}
              </h2>
              <div className="shrink-0 text-right sm:hidden">
                <div className="font-display text-5xl leading-none">
                  {value}
                </div>
                <p className="text-xs uppercase tracking-widest opacity-80">goals this season</p>
              </div>
            </div>
            <div className="hidden shrink-0 text-right sm:block">
              <div className="font-display text-6xl leading-none lg:text-7xl">
                {value}
              </div>
              <p className="text-xs uppercase tracking-widest opacity-80">goals this season</p>
            </div>
          </div>
        ) : (
          <p className="mt-3 text-sm opacity-90">
            No goals logged yet. Add players and goals to the team Google Sheet.
          </p>
        )}
      </div>
    </div>
  );
}
