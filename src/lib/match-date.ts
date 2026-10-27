/** Assemble date parts explicitly so SSR and browser punctuation match. */
export function formatMatchDate(value: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    weekday: "short", day: "numeric", month: "short", timeZone: "UTC",
  }).formatToParts(new Date(`${value}T12:00:00Z`));
  return ["weekday", "day", "month"].map((type) => parts.find((part) => part.type === type)?.value ?? "").join(" ");
}