import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { ResourceListPage } from "@/components/resources/resource-list-page";
import { filtersFor, getResources } from "@/lib/content/resources";

export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "IELTS Speaking Part 1, 2, 3 Questions & Sample Answers",
  description: "Latest IELTS Speaking Part 1, Part 2 cue cards and Part 3 questions with sample answers, fluency tips and useful vocabulary.",
  path: "/speaking",
  keywords: ["IELTS speaking cue card", "IELTS speaking part 2", "IELTS speaking questions", "IELTS speaking tips"],
});

export default async function Page() {
  const items = await getResources("speaking");
  return <ResourceListPage category="speaking" title="speaking" items={items} filters={filtersFor("speaking", items)} />;
}
