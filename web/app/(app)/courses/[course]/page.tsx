import { CourseOverview } from "@/components/courses/course-overview.tsx";
import { courseMetadata } from "@/lib/metadata.ts";
import { courseParams } from "@/lib/queries.ts";

type Props = PageProps<"/courses/[course]">;

export const generateStaticParams = courseParams;

export async function generateMetadata({ params }: Props) {
  return courseMetadata((await params).course);
}

export default function CoursePage({ params }: Props) {
  return <CourseOverview params={params} />;
}
