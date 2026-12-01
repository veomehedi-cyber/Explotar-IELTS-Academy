import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { ResourceListPage } from "@/components/resources/resource-list-page";
import { filtersFor, getResources } from "@/lib/content/resources";

export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "IELTS Writing Task 1 & Task 2 Samples and Tips",
  description: "IELTS Writing Task 1 and Task 2 sample answers, essay structures, vocabulary and examiner tips to boost your Writing band.",
  path: "/writing",
  keywords: ["IELTS writing task 2", "IELTS writing task 1", "IELTS essay samples", "IELTS writing tips Bangla"],
});

export default async function Page() {
  const items = await getResources("writing");
  return <ResourceListPage category="writing" title="writing" items={items} filters={filtersFor("writing", items)} />;
}
