"use client";

import { useState } from "react";

import { Practice, type PracticeQuestion } from "@/components/practice/practice.tsx";
import { ButtonLink } from "@/components/ui/button.tsx";

import { EmptyPage } from "./empty.tsx";

/** Today's due questions in Practice, saved as review answers. */
export function Session({ questions }: { questions: PracticeQuestion[] }) {
  // Each saved answer moves its card on and refreshes this route, so the due set the server sends shrinks as the
  // learner goes (to nothing after the last one). The session keeps the set it started with, so no question moves
  // or vanishes mid-way; a reload starts a new session over what is still due.
  const [fixed] = useState(questions);
  if (fixed.length === 0) {
    return (
      <EmptyPage
        title="Nothing due today"
        action={
          <ButtonLink href="/review" variant="secondary">
            Back to ledger
          </ButtonLink>
        }
      >
        Every question in your ledger is scheduled for later. Come back when one is due.
      </EmptyPage>
    );
  }
  return (
    <Practice
      questions={fixed}
      mode="review"
      title={`Review · ${fixed.length} due today`}
      backHref="/review"
      backLabel="Mistake ledger"
      mockHref="/mock"
    />
  );
}
