---
author: Srijan Mahajan
status: draft
tags:
  - drillbook
  - overview
---

# Drillbook — Overview

Drillbook turns NPTEL's weekly assignment-solution PDFs into a practice site with instant feedback, a mistake ledger and timed mocks. A local Python tool parses each PDF into structured questions; a Next.js site on Vercel serves them.

NPTEL's own practice experience is weak: solutions arrive as PDFs, explanations are often thin or missing, and there is no way to drill, review mistakes or time yourself.

## Documents

| Doc | Covers |
| --- | --- |
| [PRD.md](PRD.md) | Goals, non-goals, content model, screens, rules, risks, build order |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System diagram, JSON contract, ingester pipeline, site, database, stack |

## In one paragraph

Drillbook is two programs that share one contract. A Python ingester on your machine extracts each PDF, crops and transcribes its images, structures the questions with an LLM, verifies them and waits for your review. `drill push` then uploads images to Cloudflare R2 and POSTs the week's JSON to the site's ingest endpoint, which writes to Neon Postgres and refreshes the cache. Students practise on the Next.js site; questions they get wrong come back on an FSRS schedule.

## Repository layout

```
ingest/   Python ingester (uv, Docling, PyMuPDF, LLM calls, drill CLI)
web/      Next.js App Router site (Drizzle, BetterAuth, ts-fsrs)
schema/   Zod schema: the single source of truth, exported as JSON Schema
.docs/    These documents
```

## Status

Built and running locally against the Neon dev branch; not deployed yet. Weeks 1–9 of `noc26_cs173` are ingested, pushed and graded as evals (88 of 88 questions), and Weeks 0–12 of `noc22_cs44` are transcribed from screenshots and pushed (122 questions). Left: a second course through the ingester, an image-only question and an image option, the custom domain and the deployed site. See the build order in [PRD.md](PRD.md#build-order).
