import Link from "next/link";
import type { Resource, ResourceCategory } from "@/lib/content/resources";

export function ResourceDetail({
  category,
  item,
  prev,
  next,
}: {
  category: ResourceCategory;
  item: Resource;
  prev: Resource | null;
  next: Resource | null;
}) {
  return (
    <article className="container-page max-w-4xl py-8 sm:py-16">
      <Link href={`/${category}`} className="inline-flex min-h-tap items-center text-sm font-semibold text-primary">
        ← All {category} resources
      </Link>
      <div className="mt-6 flex gap-2">
        {item.filter && <span className="rounded-full bg-rose-50 px-3 py-1 text-xs text-rose-700">{item.filter}</span>}
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">{item.difficulty}</span>
      </div>
      <h1 className="mt-4 text-3xl font-bold">{item.title}</h1>
      <p className="mt-4 text-lg text-slate-600">{item.description}</p>
      {item.content.length > 0 && (
        <section className="mt-8 rounded-2xl bg-slate-50 p-6">
          <h2 className="text-xl font-bold">Practice guide</h2>
          {item.content.map((p, n) => (
            <p key={n} className="mt-4 leading-7">
              {n + 1}. {p}
            </p>
          ))}
        </section>
      )}
      {item.pdfUrl && (
        <a href={item.pdfUrl} download className="mt-6 inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-semibold text-white">
          Download PDF
        </a>
      )}
      <nav className="mt-10 grid gap-2 border-t pt-6 sm:flex sm:justify-between">
        {prev ? (
          <Link href={`/${category}/${prev.slug}`} className="flex min-h-tap items-center text-sm text-primary">
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/${category}/${next.slug}`} className="flex min-h-tap items-center justify-end text-right text-sm text-primary">
            {next.title} →
          </Link>
        )}
      </nav>
    </article>
  );
}
