import { ResourceListPage } from "@/components/resources/resource-list-page";
import { filtersFor, getResources } from "@/lib/content/resources";

export const revalidate = 300;

export default async function Page() {
  const items = await getResources("speaking");
  return <ResourceListPage category="speaking" title="speaking" items={items} filters={filtersFor("speaking", items)} />;
}
