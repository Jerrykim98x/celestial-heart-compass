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

## Project rules

- Domain types and validation live in `src/lib/domain/` (framework-agnostic) so future server functions, DB rows and the calculation engine reuse them.
- The UI gets results only through the `AnalysisEngine` interface in `src/services/analysis-engine.ts`, which returns real engine output only; add new calculators/AI behind it instead of touching pages.
- `src/lib/saju/` is a pure, deterministic TypeScript engine (no DOM, no network, no AI; must run on Cloudflare Workers). Every derived value is a `Computed<T>` — anything not truly computed is `unavailable` with a reason, never sample data. Policy lives in `policy.ts` and is recorded with `ENGINE_VERSION` in each chart; bump the version on any result-changing change.
- Engine tests run in the node vitest environment (`// @vitest-environment node`) and take expected values only from cited references in `src/lib/saju/fixtures/` (e.g. KASI), never from the engine's own output.
- Input pages pass birth info to `/report` via `src/services/request-store.ts` (sessionStorage) until reports are persisted with ids.
- `src/data/sample-report.ts` is fictional design-preview content: show it only on the labelled sample preview (no submitted request), never merged into a user's report. Unimplemented report tabs use `PreparingPanel`.
- The site is dark-first with brand tokens in `src/styles.css`; there is no theme toggle.
- Symbolic relations are computed in the pure analysis layer from versioned policy and reference tables; retain pillar positions and overlapping labels, never infer transformation or fortune from a table match.
- Compose advanced judgements from existing pillar/hidden-stem/relation output in `src/lib/saju/judgement/`; reuse the shared ten-god calculator so evidence cannot diverge from chart calculations.
- Judgement envelopes distinguish computed structural evidence/candidates from unavailable final verdicts, action strength, and siryeong; keep unverified rules in versioned review status to avoid fabricated scores or automatic transformation.
- Keep four useful-god theories independent and reconcile by problem/evidence rather than votes; preserve unavailable yong/aux/hee/gi/gu separately so absent verification cannot look like a definitive result.
