# Drillbook

Turns NPTEL's weekly solution PDFs into a practice site. A local Python ingester parses each PDF; a Next.js site serves the result.

## Read first

- [.docs/OVERVIEW.md](.docs/OVERVIEW.md): what Drillbook is, repo layout, status.
- [.docs/PRD.md](.docs/PRD.md): goals, non-goals, content model (question types, image kinds, explanations), screens, rules, risks, build order.
- [.docs/ARCHITECTURE.md](.docs/ARCHITECTURE.md): the `questions.json` contract, ingester stages and commands, site routes and caching, database tables, stack.

The docs are the source of truth. When work changes a decision in them, update the doc in the same change.

## Repo

- `ingest/data/` holds downloaded PDFs and ingester output. It is gitignored; never commit it.
- `ingest/evals/<run>/w<NN>/questions.json` are hand-written expected outputs, used to grade the parser. Official text in them is transcribed verbatim, typos included.

## Schema

- `schema/questions.ts` (Zod) is the contract. Never edit `schema/questions.schema.json` or `ingest/src/drill/models.py` by hand.
- After changing it: `pnpm --dir schema gen`, then `pnpm --dir schema test` and `uv run --directory ingest pytest`.
- TypeScript runs directly on Node 25 (no build step), so use only erasable syntax (no `enum`, no `namespace`) and import with `.ts` extensions.

## Version control

- This is a colocated jj repo: use `jj`, not `git`, for commits and history.
- Commit messages use conventional prefixes: `chore:`, `test:`, `feat:`, `fix:`, `docs:`.
- Never add a `Co-Authored-By` line (or any other attribution) to a commit message.
