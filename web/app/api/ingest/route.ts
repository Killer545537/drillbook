import { createHash, timingSafeEqual } from "node:crypto";

import { Week } from "@drillbook/schema";
import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { db } from "@/db/index.ts";
import { env } from "@/env.ts";
import { upsertWeek } from "@/lib/ingest.ts";
import { missingAssets } from "@/lib/missing-assets.ts";

// drill push's POST: { week: <questions.json>, source: { pdfSha256, parserVersion } }. The week itself is validated by
// the contract (Week, with its cross-field rules) inside upsertWeek.
const Push = z.object({
  week: z.unknown(),
  source: z.object({
    pdfSha256: z
      .string()
      .regex(/^[0-9a-f]{64}$/u)
      .nullable(),
    parserVersion: z.number().int().min(0),
  }),
});

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Whether the request carries the ingest token. Hashing both sides first makes them the same length, so the
 * comparison takes the same time whatever was sent. */
function authorized(request: NextRequest) {
  if (env.INGEST_TOKEN === undefined) return false;
  const sent = /^Bearer (.+)$/u.exec(request.headers.get("authorization") ?? "")?.[1] ?? "";
  return timingSafeEqual(digest(sent), digest(env.INGEST_TOKEN));
}

const fail = (status: number, error: string, detail?: unknown) => Response.json({ error, detail }, { status });

// A route handler, not a Server Action: the Python CLI needs a fixed URL. Rejects anything the contract rejects, and
// any week whose images aren't on R2 yet (drill push uploads them first).
export async function POST(request: NextRequest) {
  if (!authorized(request)) return fail(401, "missing or wrong ingest token");
  const body = Push.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail(400, "expected { week, source: { pdfSha256, parserVersion } }", body.error.issues);
  const week = Week.safeParse(body.data.week);
  if (!week.success) return fail(422, "the week doesn't match the questions.json contract", week.error.issues);

  const missing = await missingAssets(Object.keys(week.data.assets));
  if (missing.length > 0) return fail(409, "images not on R2 yet; run drill push again", missing);

  try {
    const result = await upsertWeek(db, week.data, body.data.source);
    // { expire: 0 }: the next visit shows the new week rather than the cached page while it revalidates.
    revalidateTag("courses", { expire: 0 });
    revalidateTag(`course:${result.courseId}`, { expire: 0 });
    return Response.json(result);
  } catch (error) {
    // upsertWeek throws for a run that isn't in web/db/courses.ts yet; anything else is a server fault.
    if (error instanceof Error && error.message.startsWith("unknown run")) return fail(422, error.message);
    throw error;
  }
}
