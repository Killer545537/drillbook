import type { Metadata } from "next";

import { openGraph } from "./og.ts";
import { courseById, courseTotal, getCourse } from "./queries.ts";

export async function courseMetadata(id: string): Promise<Metadata> {
  const course = await getCourse(id);
  if (course === undefined) return { title: "Course not found" };
  const description = `Practise NPTEL's ${course.title} (${course.instructor}, ${course.institute}) week by week: ${courseTotal(course)} assignment questions with answers and worked explanations.`;
  return {
    title: course.title,
    description,
    alternates: { canonical: `/courses/${course.id}` },
    openGraph: openGraph(course.title, description),
  };
}

const WEEK_PAGES = {
  practice: {
    title: (week: string) => `Week ${week} practice`,
    description: (week: string, title: string) =>
      `Week ${week} of NPTEL's ${title}, one question at a time: instant feedback, the answer and a worked explanation for each.`,
  },
  mock: {
    title: (week: string) => `Week ${week} mock test`,
    description: (week: string, title: string) =>
      `Run week ${week} of NPTEL's ${title} as a timed exam. Answers and explanations appear when you submit.`,
  },
};

/** Metadata for a week's practice or mock page. */
export async function weekMetadata(
  kind: keyof typeof WEEK_PAGES,
  { course: courseId, week }: { course: string; week: string },
): Promise<Metadata> {
  const course = await courseById(courseId);
  if (course === undefined) return { title: "Course not found" };
  const title = `${WEEK_PAGES[kind].title(week)} · ${course.title}`;
  const description = WEEK_PAGES[kind].description(week, course.title);
  return {
    title,
    description,
    alternates: { canonical: `/courses/${course.id}/week/${week}/${kind}` },
    openGraph: openGraph(title, description),
  };
}
