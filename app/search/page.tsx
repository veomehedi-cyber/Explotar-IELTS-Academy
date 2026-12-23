import Link from "next/link";
import { Search } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { searchSite } from "@/lib/content/search";

export const metadata = { ...buildMetadata({ title: "Search | Explotar IELTS Academy", description: "Search courses, free IELTS resources, blog posts and tools.", path: "/search" }), robots: { index: false, follow: true } };

const SUGGEST = ["Speaking", "Writing Task 2", "Band score", "Spoken English", "Vocabulary", "Scholarship", "Mock test"];

export default async function SearchPage(props: { searchParams: Promise<{ q?: string }> }) {
  const searchParams = await props.searchParams;
  const q = (searchParams.q ?? "").slice(0, 80);
  const hits = q.trim().length >= 2 ? await searchSite(q) : [];
  const groups = Array.from(new Set(hits.map((h) => h.group)));

  return (
    <section className="container-page max-w-3xl py-10 sm:py-16">
      <h1 className="font-bangla text-3xl font-bold sm:text-4xl">Search</h1>
      <form action="/search" role="search" className="relative mt-6">
        <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
        <input
          name="q"
          type="search"
          defaultValue={q}
          autoFocus
          enterKeyHint="search"
          placeholder="Courses, resources, tools, blog…"
          aria-label="Search the website"
          className="min-h-14 w-full rounded-full border border-slate-300 bg-white pl-12 pr-28 text-base shadow-sm outline-none focus:border-primary focus:ring-4 focus:ring-rose-100"
        />
        <button type="submit" className="absolute right-2 top-1/2 inline-flex min-h-11 -translate-y-1/2 items-center rounded-full bg-primary px-5 text-sm font-semibold text-white hover:bg-rose-700">
          Search
        </button>
      </form>

      {!q.trim() && (
        <div className="mt-6 flex flex-wrap gap-2">
          {SUGGEST.map((s) => (
            <Link key={s} href={`/search?q=${encodeURIComponent(s)}`} className="inline-flex min-h-tap items-center rounded-full bg-slate-100 px-4 text-sm font-semibold text-slate-700 hover:bg-rose-50 hover:text-primary">
              {s}
            </Link>
          ))}
        </div>
      )}

      {q.trim() && (
        <p className="mt-6 text-sm text-slate-600" role="status">
          {hits.length ? `${hits.length} result${hits.length === 1 ? "" : "s"} for “${q}”` : `No results for “${q}”. Try a shorter word.`}
        </p>
      )}

      {groups.map((g) => (
        <section key={g} className="mt-8">
          <h2 className="text-sm font-bold uppercase tracking-[.16em] text-primary">{g}</h2>
          <ul className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
            {hits.filter((h) => h.group === g).map((h) => (
              <li key={h.href + h.title}>
                <Link href={h.href} className="block px-5 py-4 hover:bg-rose-50/50">
                  <span className="font-semibold text-slate-900">{h.title}</span>
                  {h.text && <span className="mt-1 block text-sm leading-6 text-slate-600">{h.text}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
