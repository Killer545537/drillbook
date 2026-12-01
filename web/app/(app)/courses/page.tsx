import type { Metadata } from "next";

import { CourseLibrary } from "@/components/courses/course-library.tsx";
import { openGraph } from "@/lib/og.ts";

const DESCRIPTION =
  "Browse NPTEL courses by field and length, and practise each week’s assignment with answers and worked explanations.";

export const metadata: Metadata = {
  title: "Course library",
  description: DESCRIPTION,
  alternates: { canonical: "/courses" },
  openGraph: openGraph("Course library · Drillbook", DESCRIPTION),
};

export default function CoursesPage() {
  return <CourseLibrary />;
}
