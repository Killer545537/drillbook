import { DefaultScheduler, Rating } from "ts-fsrs";

import type { reviewState } from "@/db/schema/progress.ts";

type ReviewRow = typeof reviewState.$inferSelect;

// FSRS-7 with its defaults. No fuzz: a learner's due dates stay predictable.
const scheduler = DefaultScheduler({ enableFuzz: false });

/** The review-state columns after one answer: Good when right, Again when wrong. A question with no row yet gets a
 * new card, so pass `undefined` only for a miss (only missed questions are scheduled). */
export async function nextReview(previous: ReviewRow | undefined, correct: boolean, now: Date) {
  const s = await scheduler;
  const card =
    previous === undefined
      ? s.newCard({ now })
      : {
          ...previous.memory,
          dueAt: previous.due,
          lastReviewAt: previous.lastReview,
          state: previous.state,
          reps: previous.reps,
          lapses: previous.lapses,
        };
  const { dueAt, lastReviewAt, state, reps, lapses, ...memory } = s.review({
    card,
    grade: correct ? Rating.Good : Rating.Again,
    now,
  }).card;
  return { due: dueAt, lastReview: lastReviewAt, state, reps, lapses, memory };
}
