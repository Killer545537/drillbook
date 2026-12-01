# List recipes
default:
    @just --list

# Apply lint fixes, then format (Python)
fmt:
    uv run --directory ingest ruff check --fix
    uv run --directory ingest ruff format

# Lint and check formatting without changing files (Python)
lint:
    uv run --directory ingest ruff check
    uv run --directory ingest ruff format --check

# Type-check the ingester
typecheck:
    uv run --directory ingest ty check

# Run the schema tests on both sides
test:
    pnpm --dir schema test
    uv run --directory ingest pytest -q

# Regenerate questions.schema.json and models.py from schema/questions.ts
gen:
    pnpm --dir schema gen

# Everything that must pass before a commit
check: lint typecheck test
