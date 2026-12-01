import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { ResourceListPage } from "@/components/resources/resource-list-page";
import { filtersFor, getResources } from "@/lib/content/resources";

export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "Free IELTS Reading Practice Tests & Tips",
  description: "Free IELTS Reading practice: passages, question types, True/False/Not Given strategies and tips to improve your Reading band score.",
  path: "/reading",
  keywords: ["IELTS reading practice", "IELTS reading tips", "True False Not Given", "IELTS reading test free"],
});

export default async function Page() {
  const items = await getResources("reading");
  return <ResourceListPage category="reading" title="reading" items={items} filters={filtersFor("reading", items)} />;
}
