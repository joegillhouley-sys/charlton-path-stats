<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Load the interactive crest scene dynamically behind ClientOnly; keep the stats page server-rendered and WebGL browser-only.
- Derive the badge's relief from the existing crest artwork, sharing one geometry and texture across both outward-facing sides to preserve its details efficiently.
- Keep badge timing and inertia in the pure badge-motion module with tests; the scene's single frame callback advances it without React frame updates.
- Badge verification uses data-scene-ready and data-super-spin on the crest wrapper; development-only window.__badge exposes a state snapshot and sim(seconds) for deterministic checks on software WebGL.
- Keep match difficulty in a pure tested helper using equal-weight current-season last-five points percentage and current league rank, never venue; reuse the next-match page fetch for standings to avoid inconsistent evidence.
- Keep scorer tab filtering and ranking in a pure tested helper so presentation can omit zero-season scorers without discarding their all-time data.
- Keep supplied match-report content in a browser-safe data module separate from its collapsible presentation; register each stable report ID as a reaction target when adding a report.
- Persist anonymous report reactions through validated public server functions and restricted database RPCs; expose only aggregate counts and the caller's selections, keep visitor hashes private, and use explicit idempotent add/remove requests to avoid duplicate counts.
