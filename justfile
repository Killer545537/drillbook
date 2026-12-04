# List recipes
default:
    @just --list

# Install every dependency from the lockfiles (Node and Python)
setup:
    pnpm install --frozen-lockfile
    uv sync --directory ingest --locked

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

# Run the schema tests on both sides, and the site's
test:
    pnpm --dir schema test
    cd web && node --test lib/*.test.ts
    uv run --directory ingest pytest -q

# Regenerate questions.schema.json and models.py from schema/questions.ts
gen:
    pnpm --dir schema gen

# Generate a SQL migration after changing web/db/schema/; review it before applying
db-generate name:
    cd web && node --env-file=.env.local node_modules/drizzle-kit/bin.cjs generate --name {{name}}

# Apply pending migrations to the database in web/.env.local
db-migrate:
    cd web && node --env-file=.env.local node_modules/drizzle-kit/bin.cjs migrate

# Load web/db/courses.ts and every week in ingest/evals/ (safe to re-run)
seed:
    cd web && node --env-file=.env.local scripts/seed.ts

# Run every ingester stage on ingest/data/<course>/w<NN>/solution.pdf, on your Claude subscription (DRILL_LLM=api for an API key)
ingest course week:
    cd ingest && DRILL_LLM="${DRILL_LLM:-claude-code}" uv run drill ingest "data/{{course}}/w$(printf %02d {{week}})/solution.pdf" --course {{course}} --week {{week}}

# Re-run the ingester on every week in ingest/evals/ and score it: from=structure reuses the cached extraction (one
# LLM call a week), from=extract re-runs everything from the PDF
eval from="structure":
    cd ingest && DRILL_LLM="${DRILL_LLM:-claude-code}" uv run drill eval --from {{from}}

# Push a week: its images to R2, then its questions to the site (settings from ingest/.env)
push course week:
    cd ingest && uv run --env-file .env drill push --course {{course}} --week {{week}}

# Start the site in development mode
dev:
    pnpm --dir web dev

# Start a local Jaeger in Docker for the site's traces: OTLP over HTTP on 4318, the UI on http://localhost:16686
traces:
    docker run --rm --name drillbook-jaeger -p 127.0.0.1:4318:4318 -p 127.0.0.1:16686:16686 jaegertracing/jaeger:2.23.0

# Everything that must pass before a commit
check: lint typecheck test
