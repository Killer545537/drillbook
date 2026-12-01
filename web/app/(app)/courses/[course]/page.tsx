import { CourseHeader } from "@/components/courses/course-header.tsx";
import { CourseStats } from "@/components/courses/course-stats.tsx";
import { CourseWeeks } from "@/components/courses/course-weeks.tsx";
import { courseMetadata } from "@/lib/metadata.ts";
import { courseParams, requireCourse } from "@/lib/queries.ts";

type Props = PageProps<"/courses/[course]">;

export const generateStaticParams = courseParams;

export async function generateMetadata({ params }: Props) {
  return courseMetadata((await params).course);
}

export default async function CoursePage({ params }: Props) {
  const course = await requireCourse((await params).course);
  return (
    <>
      <CourseHeader course={course} />
      <CourseStats course={course} />
      <CourseWeeks course={course} />
    </>
  );
}
