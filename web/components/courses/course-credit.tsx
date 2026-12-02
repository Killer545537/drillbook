/** The licence credit every question set carries (NPTEL content is CC BY-SA): course, instructor, institute. */
export function CourseCredit({
  course,
}: {
  course: { title: string; nptelUrl: string; instructor: string; institute: string };
}) {
  return (
    <>
      Questions from NPTEL&apos;s <a href={course.nptelUrl}>{course.title}</a>, {course.instructor}, {course.institute}.
      Drillbook is not affiliated with NPTEL.
    </>
  );
}
