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
