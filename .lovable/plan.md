
# Charlton Pathetic — 6-a-side Team Site

A mobile-first site showing fixtures/results scraped from Footballmundial and a Golden Boot leaderboard pulled from your Google Sheet.

## Pages & layout

Single-page mobile-first layout (`src/routes/index.tsx`) with anchor sections + sticky top nav:

1. **Header** — custom "Charlton Pathetic" crest + wordmark
2. **Top Scorer call-out** — hero card highlighting current leader (name, goals, big number)
3. **Top Scorers leaderboard** — full table sorted desc by goals
4. **Fixtures & Results** — two tabs: Upcoming / Results, each row: date, opponent, score/KO time

Design: bold red/white palette inspired by the club's identity (without copying the trademarked crest), condensed display font for headers (Anton/Bebas-style), clean sans for body. Card-based layout, large tap targets, works one-handed.

## Custom crest

Generated as an original SVG/PNG asset: shield shape, crossed swords motif, "CP" monogram, "CHARLTON PATHETIC" ribbon, "EST. 2024" — visually inspired but legally distinct from the real CAFC badge.

## Data: Fixtures (scheduled refresh)

- **Lovable Cloud** enabled for a `fixtures` table (date, opponent, home_away, status, our_score, their_score, kickoff, raw).
- **Server function** `refreshFixtures` (`src/lib/fixtures.functions.ts`) fetches `https://footballmundial.com/info/leagues/11903`, parses the HTML with a lightweight regex/cheerio-style parse, filters rows mentioning "Charlton Pathetic", upserts into the table. Admin-only (requires auth + admin role) so it's safe to expose.
- **pg_cron + pg_net** scheduled hourly to hit a public `/api/public/cron/refresh-fixtures` route protected by an HMAC secret (`CRON_SECRET`).
- Public route `/` reads fixtures via a publishable-key server function (anon SELECT policy) so SSR works without auth.
- Manual "Refresh now" button on the page calls the same public cron route with the secret (only shown after a one-time hit, or just rely on cron).

## Data: Top Scorers (Google Sheets, read-only)

- Connect the **Google Sheets** connector via `standard_connectors--connect`.
- You maintain a sheet with columns: `Player | Goals` (header row 1).
- Server function `getTopScorers` calls the connector gateway: `GET /v4/spreadsheets/{id}/values/Scorers!A2:B`, returns sorted rows.
- Cached for 5 min via TanStack Query. Sheet ID stored as `SHEETS_SPREADSHEET_ID` secret (you paste it once).
- Leaderboard sorts desc; call-out box highlights row[0].

## Tech notes

- Stack: TanStack Start + Tailwind v4 + shadcn (already scaffolded).
- New files: `src/routes/index.tsx` (rewrite), `src/components/Crest.tsx`, `src/components/TopScorerCallout.tsx`, `src/components/ScorersTable.tsx`, `src/components/FixturesList.tsx`, `src/lib/fixtures.functions.ts`, `src/lib/scorers.functions.ts`, `src/routes/api/public/cron.refresh-fixtures.ts`.
- Migration: create `fixtures` table with GRANTs + RLS (anon SELECT, service_role ALL) and schedule pg_cron job.
- Secrets to add: `CRON_SECRET` (generated), `SHEETS_SPREADSHEET_ID` (you provide after connecting Sheets).

## What I'll need from you after approval

1. Approve connecting **Lovable Cloud** (for fixtures DB + cron).
2. Approve connecting the **Google Sheets** connector and paste the spreadsheet ID + sheet/tab name.
3. Make sure your sheet's first tab has `Player` in A1 and `Goals` in B1.
