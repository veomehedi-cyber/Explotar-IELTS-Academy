import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ResourceDetail } from "@/components/resources/resource-detail";
import { getResource, getResources } from "@/lib/content/resources";

export const revalidate = 300;

const category = "listening";

export async function generateStaticParams() {
  return (await getResources(category)).map((x) => ({ slug: x.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const found = await getResource(category, params.slug);
  return found ? { title: `${found.item.title} | Explotar IELTS Academy`, description: found.item.description } : {};
}

export default async function Detail(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const found = await getResource(category, params.slug);
  if (!found) notFound();
  return <ResourceDetail category={category} {...found} />;
}
