import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { ResourceListPage } from "@/components/resources/resource-list-page";
import { filtersFor, getResources } from "@/lib/content/resources";

export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "Free IELTS Resources: Grammar, Vocabulary & More",
  description: "Free IELTS study resources: grammar, vocabulary lists, study plans and exam-day guides from Explotar IELTS Academy.",
  path: "/others",
  keywords: ["IELTS vocabulary", "IELTS grammar", "IELTS study plan", "IELTS resources free"],
});

export default async function Page() {
  const items = await getResources("others");
  return <ResourceListPage category="others" title="others" items={items} filters={filtersFor("others", items)} />;
}
