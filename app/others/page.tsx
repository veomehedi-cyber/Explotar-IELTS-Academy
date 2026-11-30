import { ResourceListPage } from "@/components/resources/resource-list-page";
import { filtersFor, getResources } from "@/lib/content/resources";

export const revalidate = 300;

export default async function Page() {
  const items = await getResources("others");
  return <ResourceListPage category="others" title="others" items={items} filters={filtersFor("others", items)} />;
}
