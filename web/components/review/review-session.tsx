import { Suspense } from "react";

import { AuthLink } from "@/components/auth/auth-link.tsx";
import { buttonClass } from "@/components/ui/button.tsx";

import { dueQuestions } from "./due-questions.tsx";
import { EmptyPage } from "./empty.tsx";
import { Session } from "./session.tsx";

async function LearnerSession() {
  const questions = await dueQuestions();
  if (questions !== null) return <Session questions={questions} />;
  return (
    <EmptyPage
      title="Sign in to review"
      action={
        <AuthLink to="/sign-in" className={buttonClass({ variant: "primary" })}>
          Sign in
        </AuthLink>
      }
    >
      A review session runs the questions you got wrong once they are due. Sign in and your misses in practice and mocks
      are kept in a mistake ledger.
    </EmptyPage>
  );
}

/** A review session over the signed-in learner's questions due today. Reads the session, so it streams in. */
export function ReviewSession() {
  return (
    <Suspense
      fallback={<p className="m-0 px-6 py-16 text-center type-body-s text-ink-subtle">Finding what is due today.</p>}
    >
      <LearnerSession />
    </Suspense>
  );
}
