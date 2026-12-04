---
author: Srijan Mahajan
status: draft
tags:
  - drillbook
  - architecture
---

# Drillbook — Architecture

See [OVERVIEW.md](OVERVIEW.md) for the summary and [PRD.md](PRD.md) for requirements.

Drillbook is two programs that share one contract: a Python ingester on your machine and a Next.js site in the cloud. All parsing and LLM work happens locally; the cloud only validates, stores and serves.

```mermaid
flowchart TB
    subgraph local["Your machine · Python ingester"]
        pdf[/"<b>Solution PDF</b><br/>one per course per week"/]
        extract["<b>Extract + assets</b><br/>Docling layout · crops · transcription"]
        structure["<b>Structure</b><br/>LLM places image refs → JSON"]
        verify["<b>Verify + enrich</b><br/>checks · independent solve · explanations"]
        review{{"<b>Review</b><br/>you check flagged questions"}}
        push(["<b>drill push</b>"])
        pdf --> extract --> structure --> verify --> review --> push
    end

    subgraph cloud["Cloud · free tiers"]
        r2[("<b>Cloudflare R2</b><br/>assets/sha256.webp")]
        api["<b>POST /api/ingest</b><br/>Zod · upsert · revalidateTag"]
        db[("<b>Neon Postgres</b><br/>questions · attempts · review state")]
        site["<b>Next.js on Vercel</b><br/>Server Components read · Actions write"]
        api --> db --> site
        r2 -. images .-> site
    end

    push -- "1 · images" --> r2
    push -- "2 · JSON" --> api
    students(("Students")) -- practise --> site

    classDef step fill:#EEF2FF,stroke:#6366F1,stroke-width:1.5px,color:#1E1B4B
    classDef human fill:#FFF4E5,stroke:#D97706,stroke-width:2px,color:#451A03
    classDef store fill:#ECFDF5,stroke:#059669,stroke-width:1.5px,color:#064E3B
    classDef web fill:#F0F9FF,stroke:#0284C7,stroke-width:1.5px,color:#0C4A6E
    classDef person fill:#F8FAFC,stroke:#64748B,stroke-width:1.5px,color:#0F172A

    class pdf,extract,structure,verify,push step
    class review human
    class r2,db store
    class api,site web
    class students person

    style local fill:transparent,stroke:#94A3B8,stroke-dasharray:5 5
    style cloud fill:transparent,stroke:#94A3B8,stroke-dasharray:5 5
```

Colours mark the kind of part: indigo for pipeline steps, amber for your review, green for storage, blue for the site. A week flows top to bottom on your machine, then `drill push` sends images to R2 and the JSON to the ingest API, which writes to Neon and refreshes the site's cache.

## The shared contract

- **The schema.** Written once in Zod in `schema/questions.ts`, exported to `schema/questions.schema.json`; the ingester's Pydantic models (`ingest/src/drill/models.py`) are generated from it. `pnpm --dir schema gen` regenerates both.
  - JSON Schema carries the shape: types, required fields, patterns, no unknown fields.
  - Cross-field rules can't be expressed in JSON Schema, so they live in Zod's `superRefine` and are enforced by `/api/ingest`: unique question numbers and option keys, answers that name existing options, and `asset:` references that resolve. The ingester's verify stage applies the same rules on the Python side.
- **The image key format.** `assets/{sha256}.webp` in R2. Content-addressed, so recycled questions never upload twice and files never change.
- **The ingest endpoint.** `POST /api/ingest` with a bearer token. The site rejects anything the schema rejects, or any JSON that points at an image not yet in R2.

### `questions.json`

The ingester writes one `questions.json` per course week, next to an `assets/` folder.

```json
{
  "course": "noc26_cs173",
  "week": 4,
  "questions": [
    {
      "num": 4,
      "type": "msq",
      "marks": 1,
      "stem": "Which of these graphs are bipartite?\n\n![](asset:9f2c…)",
      "options": [
        { "key": "a", "md": "![](asset:1b7e…)" },
        { "key": "b", "md": "$K_{3,3}$" }
      ],
      "answer": ["a", "b"],
      "explanation": { "official": "…", "generated": null },
      "sourcePage": 2
    }
  ],
  "assets": {
    "9f2c…": { "kind": "diagram", "text": "Four graphs labelled G1 to G4…", "w": 820, "h": 410 }
  }
}
```

Numeric questions carry `"options": null` and `"answer": 64`. Asset keys are SHA-256 hashes of the image bytes. `course` is NPTEL's run id exactly as NPTEL writes it, with an underscore (`noc26_cs173`).

## Ingester

A Python command-line tool that turns one PDF into a reviewed `questions.json` + `assets/` folder, then pushes it. Each stage reads the previous stage's output from disk, so any stage can be re-run alone.

1. **Extract.** Docling finds page layout: text blocks, figure bounding boxes and reading order. PyMuPDF renders each page at 200 DPI. OCR runs only when a page has no text layer.
   - Each figure is cropped from the page render using its bounding box padded by 6 pt, saved as lossless WebP and keyed by the SHA-256 of those WebP bytes, so the key is also the R2 file's hash. The padding stops short of any line of text closer than that above or below the figure, so a crop never catches a sliver of the caption over it.
   - Crop from the render, never pull embedded images out of the PDF: those are often tiled, masked or CMYK.
   - With OCR off, Docling drops an image region it finds no text in, such as a screenshot of code. So any raster image placed on the page that no Docling picture covers also becomes a figure: its position comes from the PDF, its pixels still from the render, and its placeholder goes after the last text above it. A raster that mostly contains a Docling picture (a wide screenshot around a diagram) is that picture again, so it is skipped.
2. **Assets.** A vision model labels each figure's kind (`text`, `diagram`, `mixed`) and transcribes or describes it.
3. **Structure.** An LLM with structured output receives the page markdown, with `[img:9f2c…]` placeholders in reading order, plus the page render. It returns JSON per question. It only places images by ID and never handles their bytes. This is also what makes a question that spans a page break work.
   - All pages go in one call. The render is the truth when the markdown loses math or symbols, which it often does.
   - Every figure is placed as `![](asset:<sha>)`, whatever its kind. A `text` figure's transcription lives in `assets[sha].text`, not copied into the stem, and the site shows it in place of the image.
4. **Verify.** Deterministic checks first:
   - The schema, validated strictly per question, then the same cross-field rules as Zod's `superRefine`: unique question numbers, option keys and answer keys.
   - The answer key points to options that exist. MCQ has exactly one answer, MSQ at least one, numeric is an integer.
   - Every `asset:` reference resolves to a cropped image.
   - Every cropped image is used by some question. An unused image almost always means dropped or mis-assigned content.
   - Questions are numbered 1 to n with no gaps, and the count matches the course's usual count: the most common count among its other weeks in `ingest/data/` and `ingest/evals/`. A course's first week skips this.
   - Then an independent solve: a second LLM call answers each question without seeing the key. Disagreement flags the question, catching both parse errors and wrong NPTEL keys.
5. **Enrich.** Only where the official explanation is missing or thin (under 120 characters), an LLM writes one into `explanation.generated`. The official key is never changed. Figures no question uses (flagged by verify) are left out of `questions.json`, so push never uploads them.
6. **Review.** You open the week's folder and check the flagged questions in `verify.json` against the page renders and crops. At 10 to 15 questions a week this takes a few minutes. To fix one, edit `structured.json` and re-run `verify` and `enrich`.
7. **Push.** Upload missing images to R2 first, then POST the JSON to `/api/ingest`. That order means the site never points at an image that is not there yet.
   - `ingest/src/drill/push.py` reads `ingest/.env` (template in `ingest/.env.example`: R2 credentials, `SITE_URL`, `INGEST_TOKEN`). It checks each image's bytes still hash to its name, skips keys already in the bucket and sends the rest as `image/webp` with an immutable cache header. Then it POSTs `{ week, source }`, where `source` is the extract stage's PDF hash and parser version (parser version 0 for a week transcribed by hand, with the PDF's hash if the file is in the week folder).

### Safe re-runs

- Each question has a content hash, so pushing the same week twice changes nothing.
- Each source PDF records the `parser_version` that processed it, so old weeks can be re-parsed when the parser improves.
- Prompts live in `.md` files read at runtime, in `ingest/src/drill/prompts/`.

### Commands

| Command | Does |
| --- | --- |
| `drill ingest <pdf> --course <id> --week <n>` | Copies the PDF into the week's folder, then runs extract through enrich |
| `drill run --stage <name> --course <id> --week <n>` | Re-runs one stage from cached inputs |
| `drill push --course <id> --week <n>` (`just push <course> <week>`) | Uploads images, then the JSON |
| `drill eval [--from structure\|extract]` (`just eval [from]`) | Re-runs every week in `ingest/evals/` in a copy under `ingest/data/eval/` and scores it: type, key, marks, options, figure count and stem text per question. Figure references are masked, so a change to cropping (new hashes) still scores. `structure` reuses the cached extraction; `extract` starts from the PDF |

### The week's folder

`ingest/data/<course>/w<NN>/` holds the source PDF and each stage's output. Every stage reads only files written by the stages before it.

| Stage | Module | Writes |
| --- | --- | --- |
| `extract` | `extract.py` | `pages/p<NN>.png` renders, `assets/<sha>.webp` crops, `extract.json` (page markdown with placeholders, figure boxes, PDF hash, `parserVersion`) |
| `assets` | `extract.py` | `assets.json`: kind, text and size per figure, the shape of `questions.json`'s `assets` |
| `structure` | `structure.py` | `structured.json`: the week as the LLM returned it, with `generated` explanations null |
| `verify` | `verify.py` | `verify.json`: the flags, and the independent solve's answer per question |
| `enrich` | `enrich.py` | `questions.json`: `structured.json` plus generated explanations, validated against the schema |

### LLM calls

`llm.py` is the only module that talks to a provider: the Anthropic SDK with structured output (`messages.stream` with a Pydantic `output_format`). The model is `claude-sonnet-5-5`, overridden by `DRILL_MODEL`; the key comes from `ANTHROPIC_API_KEY`. Requests opt into server-side fallback (`fallbacks: "default"`), so a policy decline retries on another model instead of failing the stage.

`DRILL_LLM` picks the backend. `api` (the default) is the SDK call above. `claude-code` runs `claude -p` instead, on the Claude subscription you are signed in to, for when there is no API key: the prompt file replaces Claude Code's system prompt, the Pydantic model's JSON Schema goes to `--json-schema`, and the user turn goes in on stdin as stream-json so images pass unchanged. Each call runs from an empty temporary folder with `--restricted --strict-mcp-config --tools ""`, so no settings, hooks, MCP servers, tools or CLAUDE.md reach it. It always runs `claude-sonnet-5-5` (`DRILL_MODEL` applies to the API backend only), and it has no server-side fallback: a declined call fails the stage. Calls count against the plan's usage limits.

## Site

A Next.js App Router app on Vercel. Server Components read from Postgres directly, Server Actions handle writes from the UI, and route handlers are used only where an outside caller or a GET request is needed.

### Data access per screen

| Screen | Reads | Writes |
| --- | --- | --- |
| Landing, sign in, create account | None | BetterAuth |
| Course library | Server Component | None |
| Course dashboard | Server Component | None |
| Practice | Server Component | Server Action records each attempt |
| Review (mistake ledger) | Server Component | None |
| Review session | Server Component | Server Action records each attempt and moves its review state on |
| Timed mock | Server Component (no answers sent) | Server Action grades on submit |
| Profile and settings | Server Component | Server Action |
| Question search (app bar, ⌘K) | `GET /api/search`, fetched by TanStack Query in the browser | None |

### Routes

| Route | Screen | Data today |
| --- | --- | --- |
| `/` | Landing | Static |
| `/sign-in`, `/sign-up` | Sign in, create account | BetterAuth: Google or email and password. Every link to them adds `?next=<the page it was on>` and a successful sign-in goes back there (`safeNext` in `web/lib/route.ts` accepts only same-site paths), else to `/courses`. Already signed in: straight on to `next` by the same rule, else `/courses` |
| `/courses` | Course library | Courses and question counts from Postgres; a signed-in learner's practised count per course streams into the cards, the started filter and the progress sort |
| `/courses/[course]` | Course dashboard | Weeks and question types from Postgres; a signed-in learner's stats, per-question week progress and due count stream in (zeros for a guest) |
| `/courses/[course]/week/[week]/practice` | Practice | Live; graded in the browser. `?q=<number>` opens at that question (search results link there) |
| `/courses/[course]/week/[week]/mock` | Timed mock | Live; the page carries no answers or explanations |
| `/courses/[course]/week/[week]/mock/results` | Mock results | Answers arrive in the query string (`q<num>=…`, `t=` seconds) and are graded on the server |
| `/mock` | Mock tests | Every week with questions, grouped by course; a signed-in learner's best score per week streams in |
| `/review` | Mistake ledger | A signed-in learner's missed questions, soonest due first, with their last answer and misses by week; "Start review" opens the review session (disabled when nothing is due today) |
| `/review/session` | Review session | The signed-in learner's questions due today (before midnight, Indian time), soonest due first, across courses and weeks, in the Practice UI; each question shows its course, week and number, and credits its course. A guest gets a sign-in prompt; nothing due, a link back to the ledger |
| `/profile` | Profile and settings | Name, email and sign out from the session (guest when signed out); study preferences in localStorage, read by the mock's pace |

### Route handlers

| Route | Why it cannot be a Server Action |
| --- | --- |
| `POST /api/ingest` | The Python CLI needs a fixed URL. Bearer token `INGEST_TOKEN` (compared in constant time; unset refuses everything): 401. Body `{ week, source }`: 400 if malformed, 422 if the week breaks the contract or its run isn't in `web/db/courses.ts`, 409 listing any image not yet served from `ASSETS_URL`. Then `upsertWeek` writes the week and its `sources` row in one transaction and `revalidateTag` refreshes `courses` and `course:<id>` with `{ expire: 0 }`. |
| `/api/auth/[...all]` | BetterAuth requires it. |
| `GET /api/search?q=` | Server Actions run one at a time per client, so typed searches would queue. GET responses can be cached. Zod trims `q` and caps it at 100 characters (400 above that); returns up to 20 live questions, best first, each with its course title, week, number, practice href and a snippet (from the stem, or from an option or explanation when only those match) as plain-text runs with the matches flagged, so the page never renders HTML from the database. Math in a snippet is spelled out as text (`plainMath` in `web/lib/search.ts`: `O(n \log n)` → O(n log n), `n^2` → n²). |

### Grading

- Practice and the review session: the answer is sent to the browser and checked there for instant feedback.
- Timed mock: answers stay on the server until submit, and the Server Action grades.

### Caching

Cache Components and Partial Prefetching are on (`cacheComponents` and `partialPrefetching` in `web/next.config.ts`), with the React Compiler and typed routes. A `<Link>` prefetches its route's App Shell: the static and cached content that doesn't depend on the URL, shared by every link to that route, with session data resolved into it.

- Every course read in `web/lib/queries.ts` is a `"use cache"` function tagged `courses` (anything listing every course) or `course:<id>` (one course), with `cacheLife("days")`. Asset rows are cached for good: their key is the hash of the bytes.
- Course, practice and mock pages list their params in `generateStaticParams`, so known weeks prerender at build and new ones render on first visit. With an empty database the build fails: Cache Components needs at least one param.
- Search results are cached the same way: `searchQuestions` in `web/lib/queries.ts` is keyed by the normalized tsquery (so `Graph ` and `graph` share an entry) and tagged `courses`. The route handler itself reads the query string, so it runs per request.
- After a successful ingest, the route handler calls `revalidateTag` for `courses` and `course:<id>`, so the next page load shows the new week and search finds it. `just seed` runs outside Next and can't revalidate: restart `just dev`, or wait out the day.
- Request data streams behind `<Suspense>` while the rest of the page stays in the static shell: the session on sign-in, sign-up and profile, `params` on the course, practice and mock pages (so one App Shell serves every course and week), and `searchParams` on mock results.
- Components read the signed-in user through `getViewer()` in `web/auth/server.ts`, a `"use cache: private"` function: Partial Prefetching renders session data into the App Shell and cuts off uncached work there, which Better Auth's lookup (a database query, an expiry check against the clock) is. Server Actions call `getSession()` instead, uncached, since they decide what a request may do.
- Anything that reads the clock to render (what is due today, the study-day grid) calls `await connection()` first, so it runs per request rather than in the prefetched shell.
- Built hrefs go through `route()` in `web/lib/route.ts`, which types them as `Route` without an unchecked cast.

No websockets are needed.

### Rendering math and images

react-markdown with remark-math and rehype-katex renders inside Server Components, so students load only KaTeX's CSS. `asset:<sha>` links are rewritten to the R2 public URL. The landing's sample questions go through the same renderer (`Md`/`MdInline` in `web/lib/markdown.tsx`), handed to its client components as rendered nodes, so their math matches the study pages; the `(study)` and `(marketing)` layouts each import KaTeX's stylesheet.

### Tracing

OpenTelemetry through `@vercel/otel`, registered as service `drillbook` in `web/instrumentation.ts`.

- **Free.** Next.js's own spans (each request, route render, route handler, metadata), Better Auth's (its endpoints and hooks) and one `fetch` span per outgoing request. Neon's driver queries over `fetch`, so every Drizzle and Better Auth query shows as a `fetch POST …/sql` child without wrapping it; a `db.batch` is one span.
- **Ours**, made with `traced()` in `web/lib/trace.ts`. A failed one records only the error's class, since a query error's message carries its parameters.

| Span | Attributes |
| --- | --- |
| `upsertWeek` | `course.run`, `course.id`, `course.week`, `questions.count`, `assets.count`, `questions.inserted`, `questions.updated`, `questions.retired` |
| `searchQuestions` | `search.terms` (word count, never the words), `search.results` |
| `recordAnswer` | `question.id`, `answer.mode`, `viewer.signed_in`, `question.live` |
| `submitMock` | `course.id`, `course.week`, `mock.seconds`, `viewer.signed_in`, `questions.count`, `answers.count` |

- **Never in a span:** emails, names, answers, search text or tokens. Next puts the full URL on request spans, so `web/instrumentation.ts` cuts every query string (mock answers, search text, OAuth codes) before export. Errors thrown inside Next's or Better Auth's own spans are recorded as those libraries choose.
- **`"use cache"`.** A cached function's body only runs on a miss, so `searchQuestions` and the queries inside any cached read appear only then; a hit has no span.
- **Export.** Set by the standard `OTEL_EXPORTER_OTLP_ENDPOINT` and `OTEL_EXPORTER_OTLP_HEADERS`, which the library reads itself (not through `web/env.ts`), so moving to a hosted backend needs no code change. Unset, spans go to OTLP's default, `http://localhost:4318`; with nothing listening there the export fails silently and the site runs as normal.
- **Local viewer.** `just traces` runs Jaeger in Docker (OTLP over HTTP on 4318, UI on http://localhost:16686). That is the default endpoint, so `just dev` needs no setting to reach it.

## Database

Neon Postgres through Drizzle (`web/db/schema/`, migrations in `web/db/migrations/`), in eight tables plus BetterAuth's own. A question belongs to a course rather than a single run, so a question recycled across the January and July runs is one row and a student's history carries over.

Built so far: `courses`, `course_runs`, `questions`, `assets`, and BetterAuth's `user`, `session`, `account`, `verification` (in `web/db/schema/auth.ts`, generated by `pnpm dlx auth generate --config auth/server.ts`). Progress: `attempts`, `review_state` and `mock_sessions` (`web/db/schema/progress.ts`). Ingest: `sources` (`web/db/schema/sources.ts`).

| Table | Key columns | Notes |
| --- | --- | --- |
| `courses` | `id` (NPTEL course number, e.g. `106106231`), `title`, `discipline`, `weeks`, `instructor`, `institute`, `nptel_url` | One row per course, across all runs |
| `course_runs` | `id` (e.g. `noc26_cs173`), `course_id`, `term` | One row per semester offering |
| `sources` | `id`, `run_id`, `week`, `pdf_sha256` (null when transcribed by hand without the file), `parser_version` (0 = by hand), `ingested_at` | Every week pushed, for re-parsing and audit; `just seed`'s evals add none |
| `questions` | `id`, `course_id`, `week`, `num`, `type`, `marks`, `stem_md`, `options` (jsonb), `answer` (jsonb), `explanation_official`, `explanation_generated`, `source_page`, `content_hash` (unique), `seen_in_runs` (text[]), `search` (tsvector, GIN index) | Options live on the question as jsonb |
| `assets` | `sha256` (pk), `kind`, `text`, `width`, `height` | Image metadata. The bytes live in R2 at `assets/{sha256}.webp` |
| `attempts` | `id`, `user_id`, `question_id`, `mode` (practice, review, mock), `answer` (jsonb, raw), `correct`, `mock_session_id`, `created_at` | Keeps the raw answer, not only right or wrong |
| `review_state` | (`user_id`, `question_id`) pk, `due`, `last_review`, `state`, `reps`, `lapses`, `memory` (jsonb: the rest of the FSRS card) | FSRS-7 card per user and question, made on the first miss; only missed questions are scheduled |
| `mock_sessions` | `id` (uuid from the action), `user_id`, `course_id`, `week`, `seconds`, `submitted_at`, `score`, `max_score` | One row per submitted mock |

Course requests stay as GitHub issues, so they need no table.

### Rules the schema enforces

- `content_hash` is the SHA-256 of `[course_id, type, stem, options]` and is unique. Re-pushing a week is a no-op (rows are only rewritten when a column actually changes), a recycled question only appends to `seen_in_runs`, and a changed explanation updates the existing row instead of adding one.
- When a re-ingest no longer contains a question, its run is removed from `seen_in_runs`. A question with no runs is retired: hidden from practice but kept for its attempts.
- One function, `upsertWeek` in `web/lib/ingest.ts`, does all of this in one transaction (a neon-http batch). `just seed` and `POST /api/ingest` both call it.
- `search` is a weighted tsvector: the stem at weight A, options at B, explanations at C, with each `![](asset:…)` replaced by that figure's transcription where it appears. `upsertWeek` computes it in SQL from the week it is writing, since the transcriptions arrive in the same JSON. It can't be a generated column, which only sees its own row, and a trigger on `questions` would run before the batch writes the week's `assets`. It is one of the columns an ingest may change, so a new transcription or explanation refreshes it and a repeat ingest still touches nothing.
- Search uses the `english` text-search config rather than `simple`: stemming lets `graphs` find `graph`, and stop words stay out of the index. Identifiers and numbers pass through unchanged and both sides stem alike, so code still matches. Every word of a query must match, and the last one as a prefix, so results show while it's half typed.
- `attempts.answer` keeps exactly what the student submitted. Answer keys never change after NPTEL releases them, so attempts are graded once, when they're saved.

### Progress

Code in `web/progress/`, beside `web/auth/`.

- **Writes.** Two Server Actions in `actions.ts`, for signed-in learners only (a guest's answers stay in the page):
  - `recordAnswer` runs when practice or the review session checks an answer, and saves it with mode `practice` or `review`.
  - `submitMock` runs before the results page opens.
  - Both validate their input with Zod and grade on the server. `save.ts` writes the attempts, the mock and the review-state changes in one batch, then calls `updateTag("progress:<user>")`.
- **Review session.** `components/review/due-questions.tsx` takes the ledger's questions due today (the same rule as its "due today") and loads their weeks through the cached week reads practice uses. Every saved answer refreshes the route and the due set shrinks, so the client keeps the question list the session started with (`components/review/session.tsx`); a reload starts a new session over what is still due.
- **Scheduling.** A miss creates an FSRS card (`fsrs.ts`, ts-fsrs `DefaultScheduler`, no fuzz). Every later answer to that question moves the card on: Good when right, Again when wrong.
- **Reads.** `queries.ts` caches each learner's progress with `"use cache"`, tagged `progress:<user>`. The cached functions take the user id and stay unexported. The exported readers resolve the session first, so they render inside Suspense.
- **Study days** are counted in Indian time.

## Stack and hosting

Every hosted piece fits a free tier at this volume.

| Layer | Choice | Why |
| --- | --- | --- |
| Ingester project | Python with uv | The best ecosystem for PDF and LLM work |
| Layout | Docling | Figure bounding boxes and reading order, runs locally |
| Rendering and cropping | PyMuPDF, Pillow (WebP) | Page renders at 200 DPI, crops, encoding |
| LLM calls | Provider SDKs with structured output; Ollama optional for local vision | Reuses your multi-provider adapter |
| Ingester types | Pydantic, generated from the JSON Schema with `datamodel-code-generator` | One schema, no drift |
| Upload | boto3 against R2's S3 endpoint, httpx for the POST | R2 speaks the S3 API |
| CLI | argparse | Three commands |
| Site | Next.js App Router on Vercel Hobby | Server Components, Server Actions, tag-based caching |
| Database | Neon Postgres with Drizzle | Known stack, branching, free tier |
| Auth | BetterAuth (`web/auth/`) with Google sign-in, plus email and password | Students already have Google accounts; email covers the rest |
| Client state and forms | TanStack Query (the session, shared by the app bar, forms and sign-out; question search results), TanStack Form with Zod | One session cache that sign-in and sign-out update; validation from the same kind of schema as the contract |
| Environment | t3-env (`web/env.ts`), with every variable mapped in `runtimeEnv` | Every variable validated once and typed; no other file reads `process.env` |
| Math and markdown | react-markdown, remark-math, rehype-katex | Rendered on the server |
| Search | Postgres full-text search | No separate search service |
| Spaced repetition | `ts-fsrs` | FSRS scheduling for the mistake ledger |
| Images | Cloudflare R2 (bucket `drillbook`), on a custom domain at deploy | Zero egress fees. Development uses the bucket's `r2.dev` URL as `ASSETS_URL`; `r2.dev` is rate-limited and not for production |

### Deliberately skipped

- oRPC, and TanStack Query for server data: Server Components and `"use cache"` replace a client data layer. TanStack Query holds only what the browser fetches itself.
- Turborepo: one JS app next to one Python app needs nothing to orchestrate. One repo with `ingest/`, `web/` and `schema/` folders.
- Redis, queues, websockets, Vercel Workflows: one PDF a week needs none of them.
- A VPS: considered and dropped as unnecessary complexity.

**Hosting caveat.** Vercel Hobby is for personal, non-commercial use. Ads or a paid tier would mean moving to Pro.
