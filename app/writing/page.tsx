import { ResourceListPage } from "@/components/resources/resource-list-page";
import { filtersFor, getResources } from "@/lib/content/resources";

export const revalidate = 300;

export default async function Page() {
  const items = await getResources("writing");
  return <ResourceListPage category="writing" title="writing" items={items} filters={filtersFor("writing", items)} />;
}
