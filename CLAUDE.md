# Drillbook

Turns NPTEL's weekly solution PDFs into a practice site. A local Python ingester parses each PDF; a Next.js site serves the result.

## Read first

- [.docs/OVERVIEW.md](.docs/OVERVIEW.md): what Drillbook is, repo layout, status.
- [.docs/PRD.md](.docs/PRD.md): goals, non-goals, content model (question types, image kinds, explanations), screens, rules, risks, build order.
- [.docs/ARCHITECTURE.md](.docs/ARCHITECTURE.md): the `questions.json` contract, ingester stages and commands, site routes and caching, database tables, stack.

The docs are the source of truth. When work changes a decision in them, update the doc in the same change.

## Next.js

This Next.js version has breaking changes: APIs, conventions and file structure may differ from your training data. Before writing Next.js code, read the relevant guide in the version-matched docs at `web/node_modules/next/dist/docs/` (start at `index.md`), and heed deprecation notices.

`web/next.config.ts` sets `agentRules: false`, so `next dev` doesn't recreate `web/AGENTS.md`; this section replaces it.

## Repo

- pnpm workspace (`schema`, `web`) with one lockfile at the root; Python lives in `ingest/` (uv).
- `ingest/data/` holds downloaded PDFs and ingester output. It is gitignored; never commit it.
- `ingest/evals/<run>/w<NN>/questions.json` are hand-written expected outputs, used to grade the parser. Official text in them is transcribed verbatim, typos included.

## Agents

- Never run more than 2 subagents at the same time. Batch larger work (one agent per week, say) two at a time, starting the next only when one finishes.
- Subagents run on Sonnet 5.5: `.claude/settings.json` sets `CLAUDE_CODE_SUBAGENT_MODEL` with `CLAUDE_CODE_SUBAGENT_MODEL_FORCE`, which overrides any model passed per spawn or set in an agent definition. The ingester's `claude -p` calls are pinned to Sonnet 5.5 in `ingest/src/drill/llm.py` too.

## Commands

Run from the repo root (`just` lists them all):

- `just setup`: install every dependency from the lockfiles (pnpm and uv).
- `just fmt`: apply ruff's lint fixes, then format Python (ruff) and TypeScript (Oxfmt).
- `just check`: lint, format checks, type checks (ty, tsc) and both sides' tests. Must pass before every commit.
- `just dev`: start the site.
- `just traces`: start a local Jaeger in Docker (UI on http://localhost:16686) for the site's traces, which `just dev` sends there unless `OTEL_EXPORTER_OTLP_ENDPOINT` points elsewhere.
- `just ingest <course> <week>`: run the ingester on `ingest/data/<course>/w<NN>/solution.pdf`, its LLM calls through `claude -p` on your subscription (`DRILL_LLM=api` uses `ANTHROPIC_API_KEY` instead). Review `verify.json`'s flags before pushing.
- `just eval [from]`: re-run the ingester on every week in `ingest/evals/` and score it (`from=structure`, the default, reuses the cached extraction; `from=extract` starts from the PDFs). Run it before and after changing a prompt or the extract stage.
- `just push <course> <week>`: upload a week's images to R2, then its questions to the site's `POST /api/ingest`, with settings from `ingest/.env` (never commit it).

CI (`.github/workflows/`) has one workflow per flow (`lint`, `typecheck`, `test`, `gen`), each calling only `just`; the shared `.github/actions/setup` installs the tools and runs `just setup`. A new flow is a recipe first, then a workflow that calls it.

Style is the same on both sides: 120 columns, double quotes, sorted imports.

- Python: `ingest/pyproject.toml`, ruff rules `E4 E7 E9 F I UP B SIM RUF`.
- TypeScript: `.oxfmtrc.json` and `.oxlintrc.json` at the root. Oxlint is strict: correctness, suspicious, perf and pedantic are all errors, type-aware rules are on and warnings fail the run. Fix the code rather than disabling a rule. The few rules turned off are:
  - `react/react-in-jsx-scope`: the automatic JSX runtime makes it obsolete.
  - `eslint/no-redeclare`: misfires on a Zod value and its type sharing a name; tsc catches real redeclarations.
  - `typescript/prefer-readonly-parameter-types`: demands `readonly` on library types we can't change.
  - In `*.test.ts` only, `no-unsafe-*`: tests build deliberately invalid JSON.
  - In `*.tsx`, `max-lines-per-function` is 80 (blank lines and comments not counted) instead of 50: Oxfmt puts each JSX attribute on its own line. Split a component before raising it further.
  - The `react-perf` plugin is not enabled: it demands `useCallback`/`useMemo` for every inline prop, which only helps `memo` children and goes against React's own guidance.

## Design system

- Source of truth: the Drillbook Design System artifact (https://claude.ai/artifact/935ZeEaxnCp9r7NqeBUpq2). Read its `project/README.md` before designing a screen; it holds the voice, colour, type, layout, motion and component rules.
- Screens come from the Drillbook design canvas (https://claude.ai/artifact/HtmBwNjG2TeurRJ7mY4Ucf): one artboard per screen. Match it when changing a screen.
- `web/app/components.css` is the system's `components/bundle.css`, unchanged and imported into the `components` cascade layer. Build with its `db-*` classes (`db-btn`, `db-opt`, `db-chip`, `db-stat`, `db-card`, `db-seg`, `db-switch`, …); Tailwind utilities override them. Never import it unlayered: unlayered CSS beats every utility.
- `web/app/tokens.css` mirrors its `tokens.json` under the same variable names (`--paper`, `--ink`, `--radius-lg`, `--shadow-pop`, `--control-md`). Change a value in the system first, then here.
- Tailwind's default colours, radii and shadows are removed: use the token utilities (`bg-paper`, `text-ink-muted`, `border-line`, `rounded-xl`, `shadow-pop`, `h-control-md`) and the `type-*` text styles (`type-question`, `type-mono-label`, …). Never a raw hex or a Tailwind palette colour.
- Fonts come from `next/font` in `web/app/layout.tsx`: Geist (`font-sans`), Bricolage Grotesque (`font-display`), JetBrains Mono (`font-mono`, metadata only, uppercase).
- One light theme, no dark mode. One accent per view. Green and red only mean correct and wrong, after checking, always repeated in text.

## Structure

- `web/app/` holds routes only, in groups whose `layout.tsx` carries the shared shell: `(marketing)` landing, `(auth)` sign-in and sign-up, `(app)` pages under the app bar, `(study)` a week's practice, mock and results. A `page.tsx` composes components and holds route config (metadata, `generateStaticParams`), nothing else.
- `web/components/<area>/` holds everything a page renders; `components/ui/` the design system's primitives (`Button`, `ButtonLink`, `Input`, `Field`, `Stat`, `Progress`, `Icon`, `Logo`). Use them instead of raw `db-btn` or `db-input` markup.

## Database

- Schema in `web/db/schema/`, one file per area, re-exported by `index.ts` (Drizzle, `casing: "snake_case"`). Better Auth's tables are alone in `auth.ts`. After changing it: `just db-generate <name>`, read the SQL in `web/db/migrations/`, then `just db-migrate`.
- `just seed` loads `web/db/courses.ts` and every week in `ingest/evals/`. A course and its run must be in `courses.ts` before a week of it can be ingested.
- Writes go through `upsertWeek` in `web/lib/ingest.ts`; never insert questions any other way.
- Env vars: listed in `web/.env.example` and validated by t3-env in `web/env.ts`, the only file that reads `process.env`. Import `env` from there everywhere else. A new variable goes in its schema and in `runtimeEnv`. The standard `OTEL_*` variables are the exception: the tracing library reads them itself. Code that runs outside Next (`drizzle.config.ts`, `web/scripts/`) gets `.env.local` from `node --env-file` in the justfile, and needs every variable set. `DATABASE_URL` points at the Neon dev branch.
- A learner's progress lives in `web/progress/`: Server Actions that save answers, FSRS scheduling, and per-user cached reads tagged `progress:<user>`. Never write attempts, review state or mock sessions another way.
- Auth lives in `web/auth/`: `server.ts` (the Better Auth instance, `getViewer` for components and `getSession` for Server Actions), `client.ts` (the browser client), `session.ts` (the TanStack Query session entry the browser shares). Render with `getViewer`, never `getSession`: Partial Prefetching renders the session into the App Shell, where only a cached read works. Read the clock only after `await connection()`, and `params` only inside `<Suspense>`.
- Server data is read in Server Components and cached with `"use cache"`; TanStack Query is only for state the browser fetches itself (the session, and question search through `GET /api/search`). Forms use TanStack Form with a Zod schema.
- Scripts that Node runs directly (`web/scripts/`) import with `.ts` extensions and relative paths, not `@/`.

## Schema

- `schema/questions.ts` (Zod) is the contract. Never edit `schema/questions.schema.json` or `ingest/src/drill/models.py` by hand.
- After changing it: `just gen`, then `just test`.
- TypeScript runs directly on Node 25 (no build step), so use only erasable syntax (no `enum`, no `namespace`) and import with `.ts` extensions.

## Version control

- This is a colocated jj repo: use `jj`, not `git`, for commits and history.
- Commit messages use conventional prefixes: `chore:`, `test:`, `feat:`, `fix:`, `docs:`.
- Never add a `Co-Authored-By` line (or any other attribution) to a commit message.
