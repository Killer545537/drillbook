import { index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import { courseRuns } from "./courses.ts";

// Every week pushed to the site, for audit and for re-parsing old weeks when the parser improves.
export const sources = pgTable(
  "sources",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    runId: text()
      .notNull()
      .references(() => courseRuns.id),
    week: integer().notNull(),
    // SHA-256 of the solution PDF; null for a week transcribed by hand without the file.
    pdfSha256: text(),
    // The ingester's PARSER_VERSION (ingest/src/drill/extract.py); 0 means transcribed by hand, not parsed.
    parserVersion: integer().notNull(),
    ingestedAt: timestamp().defaultNow().notNull(),
  },
  (t) => [index().on(t.runId, t.week)],
);
