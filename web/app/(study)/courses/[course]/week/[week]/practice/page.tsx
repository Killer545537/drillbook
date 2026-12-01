import { PracticeWeek } from "@/components/practice/practice-week.tsx";
import { weekMetadata } from "@/lib/metadata.ts";
import { weekParams } from "@/lib/queries.ts";

type Props = PageProps<"/courses/[course]/week/[week]/practice">;

export const generateStaticParams = weekParams;

export async function generateMetadata({ params }: Props) {
  return weekMetadata("practice", await params);
}

export default async function PracticePage({ params }: Props) {
  return <PracticeWeek {...await params} />;
}
