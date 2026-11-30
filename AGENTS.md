<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Raksha project rules

- Front-end only: no backend, Lovable Cloud, login or server functions — judges run it as static files behind nginx via `docker compose up --build`.
- Select build settings through `docker/build-target.ts`: only Docker supplies `RAKSHA_STATIC_BUILD=1` to disable Nitro and generate the `dist/client/index.html` SPA shell; default hosted builds keep Nitro and prerender all public pages so published dependencies remain fully bundled.
- Router uses `trailingSlash: "preserve"`: prerender requests `/path/`, and the default redirect loops.
- Retry module-download errors with a full document reload, not router invalidation, because browsers cache rejected dynamic imports; keep ordinary errors on the router retry path.
- Activate the draggable Raksha shield on non-drag pointer release, suppress the follow-up click, and retain keyboard and status-label activation so touch devices do not depend on a synthetic click. Touch/pen needs a much larger move than mouse before it counts as a drag, because real finger taps wobble.
- All browser state (people, alerts, AI settings) lives in localStorage and is read in effects after hydration, never in useState initialisers.
- Detection rules live only in `src/lib/raksha/detector.ts`; alert = strong signal + urgency + score threshold. `src/test/detector.test.ts` keeps every demo script's `isScam` in sync — update both together.
- Cross-tab sync goes through `src/lib/raksha/alert-sync.ts` (BroadcastChannel, localStorage fallback); never store audio or full transcripts, only the two-line summary.
- AI mode calls an OpenAI-compatible API from the browser with the user's own key from Settings (explicit brief requirement); offline rules must always keep working without it.
- Docker build installs with bun (pinned in Dockerfile to the lockfile's bun version) on Node 20; keep `bun.lock` committed and frozen.
