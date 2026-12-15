import { useNow } from "@/lib/use-motion";

/** Turns a London date + time into a real instant, handling GMT/BST. */
export function londonInstant(date: string, hour: number, minute: number): number {
  const [y, mo, d] = date.split("-").map(Number);
  const guess = Date.UTC(y!, mo! - 1, d, hour, minute);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London", hourCycle: "h23",
    year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric",
  }).formatToParts(new Date(guess));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const shown = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return guess - (shown - guess);
}

function Unit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex min-w-[3.4rem] flex-col items-center rounded-lg bg-muted/60 py-1.5">
      <span key={value} className="tick font-display text-2xl leading-none tabular-nums text-foreground">
        {String(value).padStart(2, "0")}
      </span>
      <span className="mt-1 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">{label}</span>
    </div>
  );
}

export function Countdown({ date, time }: { date: string; time: string | null }) {
  const now = useNow();
  const match = time?.match(/(\d{1,2})[:.](\d{2})/);
  const target = londonInstant(date, match ? Number(match[1]) : 0, match ? Number(match[2]) : 0);

  if (now === null) return <div className="h-[72px] border-b border-border" aria-hidden />;
  const diff = target - now;
  const wrap = "flex min-h-[72px] items-center justify-center gap-2 border-b border-border bg-card px-4 py-3";

  if (!match) {
    if (diff <= -86400000) return null;
    return (
      <div className={wrap}>
        <span className="font-display text-xl uppercase tracking-wide text-foreground">
          {diff <= 0 ? "Match day!" : `${Math.ceil(diff / 86400000)} days to go`}
        </span>
      </div>
    );
  }
  if (diff <= 0) {
    if (diff < -3 * 3600000) return null;
    return <div className={wrap}><span className="font-display text-xl uppercase tracking-wide text-primary">Kick-off!</span></div>;
  }

  const s = Math.floor(diff / 1000);
  return (
    <div className={wrap} role="timer" aria-live="off">
      <span className="mr-1 hidden text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground sm:block">Kick-off in</span>
      <Unit value={Math.floor(s / 86400)} label="days" />
      <Unit value={Math.floor((s % 86400) / 3600)} label="hrs" />
      <Unit value={Math.floor((s % 3600) / 60)} label="mins" />
      <Unit value={s % 60} label="secs" />
    </div>
  );
}
