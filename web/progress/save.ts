import { randomUUID } from "node:crypto";

import { updateTag } from "next/cache";

import { db } from "@/db/index.ts";
import { attempts, mockSessions } from "@/db/schema/progress.ts";

import { progressTag } from "./queries.ts";
import { type Graded, reviewRows, upsertReviews } from "./reviews.ts";

type Mock = { courseId: string; week: number; seconds: number; score: number; maxScore: number };

/** Saves graded answers, plus the mock they belong to if any, with the review-state changes they cause, in one
 * transaction (neon-http runs a batch as one). Then refreshes the learner's cached progress. */
export async function saveGraded(userId: string, graded: Graded[], mock?: Mock) {
  const now = new Date();
  const id = randomUUID();
  const mockSessionId = mock === undefined ? null : id;
  const session = mock === undefined ? [] : [db.insert(mockSessions).values({ id, userId, submittedAt: now, ...mock })];
  const answered =
    graded.length === 0
      ? []
      : [
          db.insert(attempts).values(
            graded.map((g) => ({
              userId,
              questionId: g.questionId,
              mode: mock === undefined ? ("practice" as const) : ("mock" as const),
              answer: g.response,
              correct: g.correct,
              mockSessionId,
              createdAt: now,
            })),
          ),
        ];
  const reviews = graded.length === 0 ? [] : await reviewRows(userId, graded, now);
  const statements = [...session, ...answered, ...(reviews.length === 0 ? [] : [upsertReviews(reviews)])];
  const [first, ...rest] = statements;
  if (first !== undefined) await db.batch([first, ...rest]);
  updateTag(progressTag(userId));
}
