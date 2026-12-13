---
author: Srijan Mahajan
status: draft
tags:
  - drillbook
  - prd
---

# Drillbook — Product Requirements

See [OVERVIEW.md](OVERVIEW.md) for the summary and [ARCHITECTURE.md](ARCHITECTURE.md) for how it is built.

## Problem

NPTEL publishes assignment solutions as PDFs. Explanations are often thin or missing, and there is no way to drill questions, review mistakes or practise under time pressure.

## Goals

- Practise any added course week by week: MCQ, multi-select (MSQ) and integer-answer numeric questions.
- Fill in missing explanations, clearly labelled as Drillbook's, never touching the official answer key.
- Questions you get wrong come back on a spaced-repetition schedule.
- A new week appears on the site the moment it is pushed.
- Handle questions and options that are partly or entirely images.

## Non-goals

- Hosting answers to assignments that are still open.
- Automated collection of PDFs from NPTEL (deferred; see [Later](#later)).
- A server-side ingestion pipeline. Parsing runs on your machine.
- Courses added by anyone but you. Students request courses through GitHub issues.

## Users

- **Students** sign in with Google (or email and password) and practise, review and take mocks.
- **You (the maintainer)** ingest PDFs, review flagged questions and push weeks.

## Content model

Every question and option is markdown with LaTeX math and `asset:` image references. One format covers plain text, mixed text and images, and image-only content.

### Question types

| Type | Answer shape | Grading |
| --- | --- | --- |
| MCQ | One option key, e.g. `"b"` | Exact match |
| MSQ | One or more option keys, e.g. `["a", "c"]` | Set equality, no partial credit |
| Numeric | One integer, e.g. `64` | Exact integer match |

### Image kinds

Every cropped figure is sorted into one kind. The original image is always kept.

| Kind | Example | Stored | Shown on the site |
| --- | --- | --- | --- |
| `text` | A question that is a screenshot of text | Transcribed markdown in the question, image kept as `source` | The text, with a "view original" link |
| `diagram` | Graph, circuit, tree | Image + description + labels | The image, description as alt text and search content |
| `mixed` | Annotated code, a table with arrows | Both | Image with the transcription under it |

### Explanations

Each question carries an `official` explanation from the PDF and, only where that is missing or thin, a `generated` one. Generated explanations are labelled "Drillbook explanation" and shown apart from the official one.

## Screens

| Screen | Shows |
| --- | --- |
| Landing, sign in, create account | Product pitch, Google or email sign-in |
| Course library | All courses, request a course link |
| Course dashboard | Weeks with per-question progress, accuracy, due count, type breakdown |
| Practice | One question at a time, instant feedback, explanation |
| Review (mistake ledger) | Wrong questions with your last answer, the correct one and when each is due |
| Review session | The ledger's questions due today, one at a time like practice, across courses |
| Timed mock | A full week against the clock |
| Profile and settings | Account, preferences |

Search across questions is available from the site.

### Grading behaviour

- **Practice:** feedback is instant. Solutions are public anyway, so answers can be checked in the browser.
- **Timed mock:** answers are not revealed until submit; the server grades.
- **Keys are final:** NPTEL's answer key doesn't change after release, so an attempt is graded once, when it's saved.

## Rules

- Only ingest solutions after NPTEL officially releases them. Never host answers to assignments that are still open.
- NPTEL content is published under Creative Commons Attribution-ShareAlike (CC BY-SA). Credit the course, instructor and institute on every question set, and publish generated explanations under the same licence. Check the licence line on each course's page when adding it.
- The original image is always kept, even when it has been fully transcribed.
- The official answer key is never changed by Drillbook.

## Risks

Most risks are about the PDFs' inconsistent formatting. The verify stage and your review catch most of them before anything reaches the site.

| Risk | What happens | Mitigation |
| --- | --- | --- |
| Layout varies by course and instructor | Regexes break on each new template | LLM structuring with a schema, no per-course regexes |
| Scanned pages, math as images | No usable text layer | OCR fallback, plus vision transcription of `text` images |
| Image matched to the wrong question or option | Wrong content shown | Placeholders in reading order, and the "every image used" check |
| Crop clips a figure's edge | Missing labels | Pad every bounding box, and check crops during review |
| Wrong NPTEL answer key | Students learn the wrong answer | The independent-solve check flags disagreements for review |
| Same course re-runs every semester | Duplicate questions, split history | `content_hash` dedupe, `seen_in_runs` |
| Generated explanation is wrong | Misleading study material | Labelled "Drillbook explanation", kept apart from the official one, reviewed |

## Build order

Build against one hand-written week first, then replace the hand-writing with the pipeline one stage at a time. Each step ends with something you can run.

- [ ] **1. Hand-write one week.** One course week's `questions.json` + `assets/`, including an image-only question and an option that is an image.
  Done when: the file covers MCQ, MSQ and numeric, and becomes your first eval case.
  Status: Weeks 1–9 of `noc26_cs173` are evals (Weeks 1 and 7 hand-written, the rest ingested and then reviewed against the PDF), 88 questions covering MCQ, MSQ, numeric and figures in stems and explanations. An image-only question and an option that is an image are still missing.
- [x] **2. Schema.** The Zod schema in `schema/`, exported as JSON Schema, with Pydantic generated from it.
  Done when: the hand-written file validates on both sides.
- [x] **3. Database and Practice page.** Drizzle tables, a seed from the hand-written file, the Practice screen reading it.
  Done when: you can practise the week locally, math and images rendering.
  Figures in stems and explanations render from R2 (Weeks 5–9).
- [ ] **4. Ingest endpoint and push.** `POST /api/ingest` plus `drill push`, R2 bucket on a custom domain.
  Status: the endpoint, `drill push` and the R2 bucket (on its `r2.dev` URL) work locally. Left: the custom domain and the deployed site.
  Done when: pushing the hand-written week makes it appear on the deployed site, and pushing it again changes nothing.
- [x] **5. Extract and assets.** Docling layout, page renders, crops, hashing, kind and transcription.
  Done when: every figure in the week's PDF is cropped cleanly and labelled.
  Built. `just eval extract` re-runs Weeks 1–9 from their PDFs: 21 figures across Weeks 5–9, cropped without catching nearby text and without duplicates, and labelled through `claude -p`.
- [x] **6. Structure.** LLM structuring with placeholders.
  Done when: the output matches your hand-written file for that week.
  Built. Through `claude -p` on Sonnet 5.5, `just eval extract` scores 88 of 88 eval questions in Weeks 1–9 (type, key, marks, options, figure count, stem). Earlier runs scored 83–86: Week 3's follow-up questions sometimes put the earlier question's setup after their own text, and Week 8 Q1's PDF accepts either of two keys.
- [x] **7. Verify and enrich.** Deterministic checks, the independent solve, generated explanations.
  Done when: a deliberately broken key is flagged.
  Built. The checks are tested, a broken key is flagged with a stand-in solver, and the real solve runs through `claude -p`: across Weeks 1–9 it disputes three official keys (Week 1 Q7, Week 4 Q8, Week 5 Q6), still to be settled.
- [ ] **8. A second course.** Pick one with a different PDF layout.
  Done when: it ingests with no code changes, only prompt tweaks.
  Status: Blockchain and its Applications (`noc22_cs44`, IIT Kharagpur) is on the site: Weeks 0–12, 122 questions. Its assignments are screenshots of NPTEL's graded quiz pages, not PDFs, so the ingester can't read them; Sonnet subagents transcribed each week by hand, answered every question and compared with NPTEL's accepted answers (the key is what's stored; disagreements are in each week's `check.md`). Questions the schema can't hold (a hash or a decimal range as the answer), worth 0 points, or repeated from an earlier week were left out. Still open: a course whose solution PDFs go through `just ingest`.
- [x] **9. The rest of the site.** Auth, course library and dashboard, mistake ledger with FSRS, timed mocks, search, profile.
  Status: auth, the library, dashboard progress, the mistake ledger with FSRS and a review session over the questions due today, saved mocks with a mock-tests index, profile stats, and question search (Postgres full-text, from the app bar or ⌘K) are built, and Google sign-in is confirmed working.
  Done when: every screen in the design works against real data.

## Later

Deferred until the core loop of ingest, push and practise works for two courses.

- **Automated PDF collection.** An agent that controls your PC to download each week's solution PDF. Keep its job to getting the PDF into the folder and running `drill ingest`; everything after stays deterministic.
- **Presigned uploads.** If anyone other than you ever runs the ingester, the site hands out presigned R2 URLs instead of the CLI holding R2 keys.
- **Option B for layout.** Let the vision model return figure bounding boxes itself, measured against the eval set.
- **Self-hosted Postgres.** Only as a deliberate ops-learning step, with nightly `pg_dump` to R2 and a practised restore.
