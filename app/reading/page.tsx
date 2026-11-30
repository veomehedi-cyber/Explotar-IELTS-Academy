import { ResourceListPage } from "@/components/resources/resource-list-page";
import { filtersFor, getResources } from "@/lib/content/resources";

export const revalidate = 300;

export default async function Page() {
  const items = await getResources("reading");
  return <ResourceListPage category="reading" title="reading" items={items} filters={filtersFor("reading", items)} />;
}
