"use client";
import { useMemo, useState } from "react";
import type { Resource, ResourceCategory } from "@/lib/content/resources";
import { ResourceCard } from "./resource-card";
export function ResourceListPage({
  category,
  title,
  items,
  filters,
}: {
  category: ResourceCategory;
  title: string;
  items: Resource[];
  filters: string[];
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);
  const perPage = 6;
  const filtered = useMemo(
    () =>
      items.filter(
        (x) =>
          (filter === "All" || x.filter === filter) &&
          (x.title + " " + x.description + " " + x.tags.join(" ")).toLowerCase().includes(query.toLowerCase()),
      ),
    [items, filter, query],
  );
  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const visible = filtered.slice((page - 1) * perPage, page * perPage);
  function changeQuery(v: string) {
    setQuery(v);
    setPage(1);
  }
  function changeFilter(v: string) {
    setFilter(v);
    setPage(1);
  }
  return (
    <section className="container-page py-8 sm:py-16">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Free learning resources</p>
        <h1 className="mt-2 text-3xl font-bold capitalize text-slate-950 sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Search and filter practice materials to find the right resource for your preparation.
        </p>
      </div>
      <div className="mb-8 grid gap-3 sm:grid-cols-[1fr_220px]">
        <input
          value={query}
          onChange={(e) => changeQuery(e.target.value)}
          placeholder="Search resources..."
          aria-label="Search resources"
          className="min-h-12 w-full rounded-xl border border-slate-300 px-4 outline-none focus:border-primary"
        />
        <select
          value={filter}
          onChange={(e) => changeFilter(e.target.value)}
          aria-label="Filter category"
          className="min-h-12 rounded-xl border border-slate-300 bg-white px-4"
        >
          <option>All</option>
          {filters.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      {visible.length ? (
        <div className="grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((x) => (
            <ResourceCard key={x.slug} resource={x} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed p-10 text-center text-slate-500">
          No resources match your search.
        </div>
      )}
      <div className="mt-8 flex items-center justify-center gap-4">
        <button
          disabled={page === 1}
          onClick={() => setPage((p) => p - 1)}
          className="min-h-tap rounded-full border px-5 disabled:opacity-40"
        >
          Previous
        </button>
        <span className="text-sm text-slate-600">
          Page {page} of {pages}
        </span>
        <button
          disabled={page === pages}
          onClick={() => setPage((p) => p + 1)}
          className="min-h-tap rounded-full border px-5 disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </section>
  );
}
