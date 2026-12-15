import type { Scorer } from "@/lib/scorers.functions";
import { useCountUp } from "@/lib/use-motion";
import denzelCard from "@/assets/denzel-card-trimmed.png.asset.json";

export function TopScorerCallout({ scorer }: { scorer: Scorer | null }) {
  const { ref, value } = useCountUp<HTMLDivElement>(scorer?.seasonGoals ?? 0);
  return (
    <div ref={ref} className="relative overflow-hidden rounded-2xl bg-primary text-primary-foreground p-6 shadow-lg">
      <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10" aria-hidden />
      <div className="absolute -bottom-12 -left-6 h-32 w-32 rounded-full bg-white/5" aria-hidden />
      <div className="relative grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_190px] sm:gap-8">
        <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-[0.25em] opacity-80">
          Top Scorer · 26/27 Winter Season
        </p>
        {scorer ? (
          <div className="mt-4 flex flex-col gap-4">
            <div className="min-w-0">
              <h2 className="font-display text-3xl uppercase leading-none sm:text-4xl">
                {scorer.player}
              </h2>
            </div>
            <div>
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
        <img
          src={denzelCard.url}
          alt="Denzel’s FIFA-style player card, rated 90 CAM"
          width={977}
          height={1484}
          fetchPriority="high"
          className="mx-auto h-auto w-full max-w-[300px] drop-shadow-lg sm:max-w-none"
        />
      </div>
    </div>
  );
}
