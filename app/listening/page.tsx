import { ResourceListPage } from "@/components/resources/resource-list-page";
import { filtersFor, getResources } from "@/lib/content/resources";

export const revalidate = 300;

export default async function Page() {
  const items = await getResources("listening");
  return <ResourceListPage category="listening" title="listening" items={items} filters={filtersFor("listening", items)} />;
}
