# List recipes
default:
    @just --list

# Apply lint fixes, then format (Python and TypeScript)
fmt:
    uv run --directory ingest ruff check --fix
    uv run --directory ingest ruff format
    pnpm exec oxfmt

# Lint and check formatting without changing files
lint:
    pnpm --dir web exec next typegen
    uv run --directory ingest ruff check
    uv run --directory ingest ruff format --check
    pnpm exec oxlint
    pnpm exec oxfmt --check

# Type-check the ingester, the schema and the site
typecheck:
    uv run --directory ingest ty check
    pnpm --dir schema exec tsc -p .
    pnpm --dir web exec next typegen
    pnpm --dir web exec tsc --noEmit

# Run the schema tests on both sides
test:
    pnpm --dir schema test
    uv run --directory ingest pytest -q

# Regenerate questions.schema.json and models.py from schema/questions.ts
gen:
    pnpm --dir schema gen

# Generate a SQL migration after changing web/db/schema.ts; review it before applying
db-generate name:
    pnpm --dir web exec drizzle-kit generate --name {{name}}

# Apply pending migrations to the database in web/.env.local
db-migrate:
    pnpm --dir web exec drizzle-kit migrate

# Load web/db/courses.ts and every week in ingest/evals/ (safe to re-run)
seed:
    cd web && node --env-file=.env.local scripts/seed.ts

# Start the site in development mode
dev:
    pnpm --dir web dev

# Everything that must pass before a commit
check: lint typecheck test
