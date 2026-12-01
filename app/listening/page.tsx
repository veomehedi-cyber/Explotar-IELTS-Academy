import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { ResourceListPage } from "@/components/resources/resource-list-page";
import { filtersFor, getResources } from "@/lib/content/resources";

export const revalidate = 300;

export const metadata: Metadata = buildMetadata({
  title: "Free IELTS Listening Practice & Tips",
  description: "Free IELTS Listening practice with audio tasks, map and form completion tips and strategies to reach band 7+.",
  path: "/listening",
  keywords: ["IELTS listening practice", "IELTS listening tips", "IELTS listening test free"],
});

export default async function Page() {
  const items = await getResources("listening");
  return <ResourceListPage category="listening" title="listening" items={items} filters={filtersFor("listening", items)} />;
}
