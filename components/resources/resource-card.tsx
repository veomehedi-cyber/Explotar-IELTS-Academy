import Link from "next/link";
import type { Resource } from "@/lib/content/resources";

// The whole card is one big tap target (the title link stretches over it).
export function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <article className="relative min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md focus-within:ring-2 focus-within:ring-rose-200 sm:p-6">
      <div className="mb-3 flex flex-wrap gap-2">
        {resource.filter && <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">{resource.filter}</span>}
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs capitalize text-slate-600">{resource.difficulty}</span>
        {resource.youtubeUrl && <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">▶ Video</span>}
        {resource.pdfUrl && <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">PDF</span>}
      </div>
      <h2 className="text-lg font-bold text-slate-900">
        <Link href={`/${resource.category}/${resource.slug}`} className="outline-none after:absolute after:inset-0 after:rounded-2xl hover:text-primary">
          {resource.title}
        </Link>
      </h2>
      <p className="mt-2 leading-7 text-slate-600">{resource.description}</p>
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="min-w-0 truncate text-sm text-slate-600">{resource.tags.join(" · ")}</span>
        <span aria-hidden className="shrink-0 text-sm font-semibold text-primary">Explore →</span>
      </div>
    </article>
  );
}
