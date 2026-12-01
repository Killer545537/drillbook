import { MockWeek } from "@/components/mock/mock-week.tsx";
import { weekMetadata } from "@/lib/metadata.ts";
import { weekParams } from "@/lib/queries.ts";

type Props = PageProps<"/courses/[course]/week/[week]/mock">;

export const generateStaticParams = weekParams;

export async function generateMetadata({ params }: Props) {
  return weekMetadata("mock", await params);
}

export default async function MockPage({ params }: Props) {
  return <MockWeek {...await params} />;
}
