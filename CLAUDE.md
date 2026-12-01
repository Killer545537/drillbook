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

## Commands

Run from the repo root (`just` lists them all):

- `just fmt`: apply ruff's lint fixes, then format the Python code.
- `just check`: lint, format check, ty type check and both sides' tests. Must pass before every commit.

Python style is set in `ingest/pyproject.toml`: 120 columns, double quotes, ruff rules `E4 E7 E9 F I UP B SIM RUF`.

## Schema

- `schema/questions.ts` (Zod) is the contract. Never edit `schema/questions.schema.json` or `ingest/src/drill/models.py` by hand.
- After changing it: `just gen`, then `just test`.
- TypeScript runs directly on Node 25 (no build step), so use only erasable syntax (no `enum`, no `namespace`) and import with `.ts` extensions.

## Version control

- This is a colocated jj repo: use `jj`, not `git`, for commits and history.
- Commit messages use conventional prefixes: `chore:`, `test:`, `feat:`, `fix:`, `docs:`.
- Never add a `Co-Authored-By` line (or any other attribution) to a commit message.
