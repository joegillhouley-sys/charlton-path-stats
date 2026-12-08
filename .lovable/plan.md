# Match Report section

## Placement
Add **Match Report** directly below **Next Match** and above **League Standings** on the home page, keeping the upcoming-game preview and latest-game recap together.

## Presentation
- Show the latest supplied report with its opponent, match date and final score.
- Use a collapsed preview that expands to reveal the full write-up, matching the compact approach used by Next Match.
- Preserve your wording and paragraph breaks; do not generate commentary or invent match events.
- Match the site's existing styling and keep long reports readable on phones.
- Until you supply the first report, show a simple “No match report yet” message rather than a fictional example.

## Supplying reports
For this first version, send the write-up in chat with the opponent and match date, and it can be added to the site. A report editor, automated writing and a searchable archive are outside this change.

## Technical details
- Create a focused match-report component and a separate data module for supplied report content.
- Insert the section in `src/routes/index.tsx` without changing fixtures, scorer rankings, opposition analysis or league standings.
- No changes to database access, sign-in, security findings or public agent tools.

## Verification
Check the section order, expand/collapse interaction, and long-report readability on desktop and mobile. Publishing the first real report depends on receiving your write-up.
