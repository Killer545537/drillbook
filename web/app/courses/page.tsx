import type { Metadata } from "next";
import { connection } from "next/server";

import { AppBar } from "@/components/app-bar.tsx";
import { openGraph } from "@/lib/og.ts";
import { listCourses } from "@/lib/queries.ts";

import { Library } from "./library.tsx";

const DESCRIPTION =
  "Browse NPTEL courses by field and length, and practise each week’s assignment with answers and worked explanations.";

export const metadata: Metadata = {
  title: "Course library",
  description: DESCRIPTION,
  alternates: { canonical: "/courses" },
  openGraph: openGraph("Course library · Drillbook", DESCRIPTION),
};

export default async function CoursesPage() {
  await connection();
  const courses = await listCourses();
  return (
    <>
      <AppBar current="courses" />
      <div className="mx-auto w-full max-w-[1280px] px-6 pt-10 pb-20">
        <Library courses={courses} />
      </div>
    </>
  );
}
