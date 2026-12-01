import { redirect } from "next/navigation";
import { connection } from "next/server";

import { firstWeek, mockHref } from "@/lib/queries.ts";

// ponytail: "Mock tests" in the app bar opens the first available week's mock; a mock-test index can replace this
// once mock sessions are stored (build step 9).
export default async function MockIndex() {
  await connection();
  const first = await firstWeek();
  redirect(first === undefined ? "/courses" : mockHref(first.courseId, first.week));
}
